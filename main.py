import io
import json
import re
import sqlite3

from sounds import similar
from contextlib import closing
from functools import lru_cache
from pathlib import Path
from threading import Lock
from typing import Literal

from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from starlette.middleware.trustedhost import TrustedHostMiddleware

ROOT = Path(__file__).resolve().parent
DB = ROOT / "practice.sqlite3"
course = json.loads((ROOT / "lessons.json").read_text(encoding="utf8"))
phrases = [p for lesson in course["lessons"] for p in lesson["phrases"]]
Language = Literal["ar", "fr"]
app = FastAPI()
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1", "testserver"])


class Progress(BaseModel):
    courseVersion: int = 0
    current: int = Field(default=0, ge=0, lt=len(course["lessons"]))
    steps: dict[str, int] = {}
    recent: list[int] = []
    completed: list[int] = []
    saved: list[int] = []
    recall: dict[str, list[str]] = {}
    daily: dict[str, int] = {}
    seconds: dict[str, int] = {}


def connect():
    db = sqlite3.connect(DB)
    db.execute("CREATE TABLE IF NOT EXISTS progress (language TEXT PRIMARY KEY, data TEXT)")
    return db


@app.get("/api/course")
def get_course():
    return course


@app.get("/api/progress/{language}")
def load_progress(language: Language) -> Progress:
    with closing(connect()) as db:
        row = db.execute("SELECT data FROM progress WHERE language=?", (language,)).fetchone()
    return Progress.model_validate_json(row[0]) if row else Progress()


@app.put("/api/progress/{language}")
def save_progress(language: Language, progress: Progress):
    with closing(connect()) as db, db:
        db.execute("INSERT OR REPLACE INTO progress VALUES (?, ?)",
                   (language, progress.model_dump_json()))
    return {"saved": True}


# Load on the first recording so the notebook also works without model files.
@lru_cache(maxsize=1)
def model():
    from faster_whisper import WhisperModel
    return WhisperModel("base", device="cpu", compute_type="int8")


model_lock = Lock()


def transcribe(data, language):
    from faster_whisper.audio import decode_audio

    try:
        samples = decode_audio(io.BytesIO(data), sampling_rate=16000)
    except (ValueError, OSError, RuntimeError, IndexError) as exc:
        raise HTTPException(400, "Could not read this recording.") from exc
    if not 1600 <= len(samples) <= 16000 * 20:
        raise HTTPException(400, "Record between one and fifteen seconds.")
    with model_lock:
        segments, _ = model().transcribe(samples, language=language, beam_size=3,
                                         condition_on_previous_text=False)
        return " ".join(s.text.strip() for s in segments if s.no_speech_prob < 0.8)


def normalize(text):
    text = re.sub("[أإآ]", "ا", text.lower()).replace("ى", "ي").replace("ة", "ه")
    return re.sub(r"[\W_ً-ٟ]", "", text)


def feedback(language, index, transcript):
    phrase = phrases[index]
    target = phrase["fr" if language == "fr" else "latin"]
    if not normalize(transcript):
        return {"match": False, "message": "No clear speech detected. Move closer and try again."}
    if language == "ar" and similar(target, transcript):
        return {"match": True, "message": "The consonants lined up. Replay your vowels and rhythm."}
    if normalize(target) == normalize(transcript):
        return {"match": True, "message": "Whisper recognized the phrase."}

    tip = phrase.get("notes", {}).get(language) or course["lessons"][index // 4]["tips"][language]
    if language == "fr":
        message = f'Heard “{transcript}”. Try “{target}”. {tip}'
    else:
        # Keep the learner-facing text in Lebanese chat spelling.
        sounds = {"2": "Briefly stop the air as in uh-oh.",
                  "3": "Use your voice with a gently narrowed throat.",
                  "7": "Let breath out with a deeper h sound."}
        word = phrase["latin"]
        cue = next((f"{n} — {sounds[n]}" for n in word if n in sounds), tip)
        message = f"Try {word} again. {cue} Whisper can miss dialect words."
    return {"match": False, "message": message}


@app.post("/api/speak/{language}/{index}")
def speak(language: Language, index: int, audio: UploadFile):
    if not 0 <= index < len(phrases):
        raise HTTPException(404, "Unknown phrase.")
    data = audio.file.read(2_000_001)
    if len(data) > 2_000_000:
        raise HTTPException(413, "Use a shorter recording.")
    try:
        text = transcribe(data, language)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(503, "Whisper could not start. Check the model download and retry.") from exc
    return feedback(language, index, text)


app.mount("/", StaticFiles(directory=ROOT / "static", html=True))
