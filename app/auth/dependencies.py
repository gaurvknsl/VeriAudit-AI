from fastapi import Depends, HTTPException, Request
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.auth.sessions import SESSION_COOKIE
from app.database import get_db


def get_current_user(request: Request, db: Session = Depends(get_db)):
    session_id = request.cookies.get(SESSION_COOKIE)
    if not session_id:
        raise HTTPException(status_code=401, detail="Not authenticated")

    user = db.execute(
        text("""
            SELECT users.id, users.email
            FROM sessions
            JOIN users ON users.id = sessions.user_id
            WHERE sessions.session_id = :session_id
              AND sessions.expires_at > CURRENT_TIMESTAMP
        """),
        {"session_id": session_id},
    ).fetchone()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    return user
