"""Persist the one session used by the site and the API."""

from datetime import datetime, timedelta, timezone
import uuid

from sqlalchemy import text

SESSION_COOKIE = "session_id"
SESSION_TTL = timedelta(days=7)


def create_session(db, user_id):
    session_id = str(uuid.uuid4())
    # SQL CURRENT_TIMESTAMP is UTC, including the local SQLite setup.
    expires_at = datetime.now(timezone.utc).replace(tzinfo=None) + SESSION_TTL

    db.execute(
        text("""
            INSERT INTO sessions (session_id, user_id, expires_at)
            VALUES (:session_id, :user_id, :expires_at)
        """),
        {"session_id": session_id, "user_id": user_id, "expires_at": expires_at},
    )
    return session_id


def delete_session(db, session_id):
    db.execute(
        text("DELETE FROM sessions WHERE session_id = :session_id"),
        {"session_id": session_id},
    )
