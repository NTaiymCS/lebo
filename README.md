# lebo

A small study notebook for Lebanese Arabic and French. The Lebanese course uses the spelling people use in texts, so you can type **Mar7aba** or **Kifak** with an English keyboard.

## GitHub Pages

[Open lebo](https://ntaiymcs.github.io/lebo/) in a current desktop browser. No Python installation is needed. The first speaking exercise downloads Transformers.js and multilingual Whisper Tiny. The browser processes recordings on your device. You can also listen to your clip and continue with self-review.

Each browser keeps its own progress for each language. Clearing site data clears that progress. The optional Python version below keeps a separate SQLite notebook.

To preview the Pages version locally, run `python -m http.server 8080 --bind 127.0.0.1` in the project folder and open [the preview](http://127.0.0.1:8080/). The root index loads the static version. FastAPI serves static/index.html instead.

## Optional Python version on Windows

1. Install Python 3.12 with the Windows launcher.
2. Download and extract this repository, or clone it.
3. Double-click **start.bat**. Leave the terminal open and visit [localhost](http://127.0.0.1:8000).

The first run installs the dependencies in a virtual environment. The first recording downloads the multilingual Whisper base model from Hugging Face. After that, the model runs locally on the CPU. There are no API keys, paid services or hosting accounts to set up.

### Run from a terminal

From the repository folder, with Python 3.12 and a virtual environment active, run

```sh
python -m pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

## Studying

Each language has 30 lessons, including an Inclusive section on relationships and identity. Open **First 32 words & sentence builder** in the word list to work on sounds, word order and making requests.

A full lesson has 40 steps. Aim for 15 minutes of guided study. After the core exercises, finish 15 minutes of active practice in total to mark the lesson complete. Extra rounds come in sets of four. The timer pauses after a minute without interaction or when you leave the tab. Use Practice for short drills without a time requirement.

Workbook has a printable sheet for every lesson. Show the answer key before printing if you want it on a separate page. Conjugation covers all 29 verbs in both languages. Switch between present, past, future, action in progress, negative forms and commands. French also has a separate simple future chart. Zodiac includes all twelve signs and a speaking lesson.

Progress and bookmarks from the earlier version carry over. In-progress lessons restart at the first card because the exercise order changed. Free writing is temporary.  The study log counts a phrase as recalled after an unassisted correct answer on two different days.

In the Lebanese word list, choose **Verb charts** to see four forms for each of 29 verbs selected from two study decks. The original decks are not included.

## Speech and storage

In the Python version, the browser records up to 15 seconds and sends the clip to the local FastAPI server. You can replay the clip before moving on. The app does not save recordings or transcripts to the database.

[faster-whisper](https://github.com/SYSTRAN/faster-whisper) transcribes the clip. French answers are compared with the target phrase. For Lebanese, the app compares consonants because short vowels are often missing from transcripts. Short phrases and dialect words are easy to mishear. A match cannot tell you whether every sound was correct.

Listen uses installed system voices. Lebanese playback approximates chat spelling and can sound different from a native speaker. If a local voice is missing, install a French or Arabic speech pack in system settings.

For the Python version, progress lives in **practice.sqlite3** next to main.py. Keep this file when updating. This is a single-user app. Keep the server on localhost. GitHub Pages alone cannot run the Python backend.

## Tests

Run `python -m unittest -v` from the project folder. The tests use a temporary database and do not download a speech model.
