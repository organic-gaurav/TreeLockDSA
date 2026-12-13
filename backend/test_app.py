"""API integration tests in a throwaway SQLite database."""

import tempfile, os, unittest
from pathlib import Path
from datetime import timedelta
from unittest.mock import patch
from fastapi.testclient import TestClient

folder = tempfile.TemporaryDirectory()
os.environ["DATABASE_URL"] = "sqlite:///" + (Path(folder.name) / "test.db").as_posix()
os.environ["RUNNER"] = "reference"
from app.main import app
from app.seeds.seed_all import seed
from app.models import UserProgress, now, Problem
from app.database import SessionLocal, engine


class TreeLock(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)
        cls.client.__enter__()
        seed()

    @classmethod
    def tearDownClass(cls):
        cls.client.__exit__(None, None, None)
        engine.dispose()
        folder.cleanup()

    def post(self, route, **body):
        response = self.client.post("/api/" + route, json=body)
        self.assertEqual(response.status_code, 200, response.text)
        return response.json()

    def get(self, route):
        res = self.client.get("/api/" + route)
        self.assertEqual(res.status_code, 200)
        return res.json()

    def test_curriculum(self):
        data = self.get("patterns")
        self.assertEqual(len(data), 10)
        self.assertEqual(sum(p["total"] for p in data), 69)
        with SessionLocal() as s:
            for p in s.query(Problem):
                self.assertGreaterEqual(len(p.test_cases_json), 3)
                for l in ["cpp", "py"]:
                    source = getattr(p, "ghost_template_" + l)
                    steps = [
                        a["code_line_" + l]
                        for a in p.line_explanations_hinglish_json
                        if a["code_line_" + l]
                    ]
                    self.assertEqual(source.splitlines(), steps)
                    run = self.post("execute", problem_id=p.id, language=l, code=source)
                    self.assertTrue(run["passed"], p.title)

    def test_gates(self):
        p = self.get("problems/1")["problem"]

        def submit(stage, errors=0, hints=0):
            run = self.post(
                "execute",
                problem_id=1,
                stage=stage,
                language="py",
                code=p["ghost_template_py"],
            )
            payload = dict(
                run_id=run["run_id"],
                syntax_error_count=errors,
                hint_count=hints,
                time_taken_sec=71,
            )
            verdict = self.post("attempts", **payload)
            self.assertEqual(
                self.client.post("/api/attempts", json=payload).status_code, 409
            )
            return verdict

        for v in [submit(1), submit(2), submit(3, 1), submit(3, 0, 1)]:
            self.assertFalse(v["mastered"])
        for days in (1, 3, 7, 21):
            verdict = submit(3)
            self.assertTrue(verdict["mastered"])
            self.assertEqual(verdict["interval_days"], days)
            self.assertEqual(submit(3)["interval_days"], days)
            with SessionLocal() as s:
                s.get(UserProgress, 1).next_review_at = now() - timedelta(hours=1)
                s.commit()
            self.assertTrue(self.get("dashboard/stats")["reviews"][0]["due"])
        self.assertNotEqual(self.get("problems/2")["status"], "LOCKED")
        seed()
        self.assertEqual(self.get("problems/1")["status"], "NEEDS_REVIEW")

    def test_coach(self):
        self.post(
            "mistakes",
            problem_id=3,
            language="cpp",
            error_category="STL type",
            error_message_hinglish="Bracket lagao",
            code_snippet="vector<int a;",
        )
        self.assertEqual(
            self.get("drills/syntax-weaknesses")[0]["category"], "STL type"
        )
        self.assertEqual(
            self.post(
                "explain-line",
                problem_id=16,
                language="py",
                line="if not root: return 0",
                line_number=3,
            )["concept_tag"],
            "Base case",
        )

    @unittest.skipUnless(
        os.getenv("TEST_WASM") == "1",
        "Set TEST_WASM=1 to exercise the installed runtimes",
    )
    def test_wasm(self):
        with patch.dict(os.environ, RUNNER="wasm"):
            p = self.get("problems/16")["problem"]
            for lang in ("py", "cpp"):
                src = p["ghost_template_" + lang]
                for code, passed in [
                    (src, True),
                    (src.replace("max(", "min("), False),
                    (src + "\ninvalid syntax", False),
                ]:
                    run = self.post("execute", problem_id=16, language=lang, code=code)
                    self.assertEqual(run["passed"], passed, run)
                    self.assertEqual(run["runner"], "wasm")


if __name__ == "__main__":
    unittest.main()
