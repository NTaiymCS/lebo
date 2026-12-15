import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

import main


class NotebookTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.enterContext(patch.object(main, "DB", Path(folder.name) / "test.sqlite3"))
        self.client = TestClient(main.app)

    def test_course(self):
        self.assertEqual(self.client.get("/").status_code, 200)
        course = self.client.get("/api/course").json()
        self.assertEqual(len(course["lessons"]), 30)
        for lesson in course["lessons"]:
            self.assertEqual(len(lesson["phrases"]), 4)
            for phrase in lesson["phrases"]:
                self.assertNotRegex(phrase["latin"], "[\u0600-\u06ff]")

    def test_progress_is_separate(self):
        url = "/api/progress/"
        self.client.put(url + "fr", json={"completed": [0], "saved": [3]})
        self.assertEqual(self.client.get(url + "ar").json()["completed"], [])
        self.assertEqual(self.client.get(url + "fr").json()["saved"], [3])
        self.assertEqual(self.client.get(url + "xx").status_code, 422)

    @patch("main.transcribe", return_value="Bonjour !")
    def test_match(self, transcribe):
        response = self.client.post("/api/speak/fr/0", files={"audio": b"sample"})
        self.assertTrue(response.json()["match"])

    def test_dialect_feedback(self):
        self.assertTrue(main.feedback("ar", 0, "مَرْحَبَا")["match"])
        result = main.feedback("ar", 0, "أهلا")
        self.assertFalse(result["match"])
        self.assertNotRegex(result["message"], "[\u0600-\u06ff]")

    def test_bad_audio(self):
        response = self.client.post("/api/speak/ar/0", files={"audio": b"invalid"})
        self.assertEqual(response.status_code, 400)

    def test_empty_speech(self):
        self.assertFalse(main.feedback("fr", 0, "")["match"])

    def test_workbook_examples(self):
        for lesson in main.course['lessons']:
            for phrase in lesson['phrases']:
                example = phrase['example']
                for key in ('ar', 'fr', 'en'):
                    self.assertEqual(len(example[key]), 2)
                    self.assertTrue(all(part.strip() for part in example[key]))
                self.assertNotRegex(' '.join(example['ar']), '[\u0600-\u06ff]')

    def test_greeting_note(self):
        greeting, question = main.phrases[:2]
        self.assertNotIn('Kifak', greeting['notes']['ar'])
        self.assertIn('Kifak', question['notes']['ar'])
        self.assertIn('kifik', question['notes']['ar'])
