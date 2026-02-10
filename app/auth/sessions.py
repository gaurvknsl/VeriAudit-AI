import uuid
from datetime import datetime, timedelta

from sqlalchemy import text


def create_session(db, user_id):
    session_id = uuid.uuid4()
    expires_at = datetime.utcnow() + timedelta(days=7)

    db.execute(
        text("""
            INSERT INTO sessions (session_id, user_id, expires_at)
            VALUES (:session_id, :user_id, :expires_at)
        """),
        {
            "session_id": session_id,
            "user_id": user_id,
            "expires_at": expires_at,
        }
    )
    db.commit()

    return session_id


def delete_session(db, session_id):
    db.execute(
        text("""
            DELETE FROM sessions
            WHERE session_id = :session_id
        """),
        {
            "session_id": session_id
        }
    )
    db.commit()
