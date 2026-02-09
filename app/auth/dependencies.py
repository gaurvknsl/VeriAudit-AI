from fastapi import Request, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from sqlalchemy import text

from fastapi import Request, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.database import get_db

from fastapi import Request, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.database import get_db


def get_current_user(
    request: Request,
    db: Session = Depends(get_db)
):
    session_id = request.cookies.get("session_id")

    if not session_id:
        raise HTTPException(status_code=401, detail="Not authenticated")

    result = db.execute(
        text("""
            SELECT users.id, users.email
            FROM sessions
            JOIN users ON users.id = sessions.user_id
            WHERE sessions.session_id = :session_id
              AND sessions.expires_at > NOW()
        """),
        {"session_id": session_id}
    ).fetchone()

    if not result:
        raise HTTPException(status_code=401, detail="Invalid or expired session")

    return result
