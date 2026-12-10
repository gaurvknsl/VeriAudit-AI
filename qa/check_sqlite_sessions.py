import unittest
from unittest.mock import patch

from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.auth.dependencies import get_current_user
from app.database import get_db


class SQLiteSessionsTests(unittest.TestCase):
    def test_session_expiry(self):
        engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        self.addCleanup(engine.dispose)
        with engine.begin() as conn:
            conn.exec_driver_sql("CREATE TABLE users(id TEXT PRIMARY KEY, email TEXT)")
            conn.exec_driver_sql(
                "CREATE TABLE sessions(session_id TEXT PRIMARY KEY, user_id TEXT, expires_at DATETIME)"
            )
            conn.exec_driver_sql("INSERT INTO users VALUES ('fixture', 'fixture@example.test')")
            conn.exec_driver_sql(
                "INSERT INTO sessions VALUES "
                "('future', 'fixture', datetime('now', '+1 day')), "
                "('past', 'fixture', datetime('now', '-1 day'))"
            )

        make_session = sessionmaker(bind=engine)

        def get_test_db():
            with make_session() as db:
                yield db

        app = FastAPI()
        app.dependency_overrides[get_db] = get_test_db

        @app.get("/session")
        def session(user=Depends(get_current_user)):
            return {"email": user.email}

        with patch.dict("os.environ", {"DEMO_MODE": "false"}):
            with TestClient(app, raise_server_exceptions=False) as client:
                self.assertEqual(client.get("/session").status_code, 401)
                client.cookies.set("session_id", "future")
                valid = client.get("/session")
                self.assertEqual(valid.status_code, 200)
                self.assertEqual(valid.json(), {"email": "fixture@example.test"})
                client.cookies.set("session_id", "past")
                self.assertEqual(client.get("/session").status_code, 401)
