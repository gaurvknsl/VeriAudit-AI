"""Exercise the SQLite initializer as a command against an isolated disk file."""

import os
import sqlite3
import subprocess
import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from init_tables import initialize_sqlite


class SQLiteInitializationTests(unittest.TestCase):
    def test_initializing_twice_preserves_auth_and_audit_rows(self):
        with TemporaryDirectory() as folder:
            path = Path(folder) / "synthetic.sqlite3"

            def initialize():
                subprocess.run(
                    [sys.executable, "-B", "init_tables.py", "--db", str(path)],
                    cwd=Path(__file__).resolve().parents[1],
                    env={**os.environ, "DATABASE_URL": "not-a-valid-url"},
                    capture_output=True,
                    text=True,
                    check=True,
                )

            initialize()
            with sqlite3.connect(path) as conn:
                self.assertEqual(set(conn.execute(
                    "SELECT name FROM sqlite_master WHERE type = 'table'"
                )), {("users",), ("sessions",), ("audit_logs",)})
                conn.execute("INSERT INTO users VALUES (?, ?, ?, ?)",
                             ("dummy-user", "demo@example.invalid", "fixture", "dummy-account"))
                conn.execute("INSERT INTO sessions VALUES (?, ?, ?)",
                             ("dummy-session", "dummy-user", "2099-01-01 00:00:00"))
                conn.execute("INSERT INTO audit_logs (doc_id) VALUES (?)", ("dummy-audit",))
            initialize()
            with sqlite3.connect(path) as conn:
                self.assertEqual(conn.execute("SELECT email FROM users").fetchall(),
                                 [("demo@example.invalid",)])
                self.assertEqual(conn.execute("SELECT user_id FROM sessions").fetchall(),
                                 [("dummy-user",)])
                self.assertEqual(conn.execute("SELECT doc_id FROM audit_logs").fetchall(),
                                 [("dummy-audit",)])

    def test_initializer_rejects_urls_and_non_database_paths(self):
        for path in ("postgresql://example.invalid/db", "file:other.sqlite", ":memory:", "README.md"):
            with self.subTest(path=path), self.assertRaises(ValueError):
                initialize_sqlite(path)
