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


import os
from collections import namedtuple

# Demo user for testing (when DEMO_MODE=true)
DemoUser = namedtuple('DemoUser', ['id', 'email'])
DEMO_USER = DemoUser(id=0, email="demo@veriaudit.local")

def get_current_user(
    request: Request,
    db: Session = Depends(get_db)
):
    # HACKATHON DEMO MODE: Skip auth if DEMO_MODE is set
    if os.getenv("DEMO_MODE", "false").lower() == "true":
        return DEMO_USER

    session_id = request.cookies.get("session_id")

    if not session_id:
        raise HTTPException(status_code=401, detail="Not authenticated")

    result = db.execute(
        text("""
            SELECT users.id, users.email
            FROM sessions
            JOIN users ON users.id = sessions.user_id
            WHERE sessions.session_id = :session_id
              AND sessions.expires_at > CURRENT_TIMESTAMP
        """),
        {"session_id": session_id}
    ).fetchone()

    if not result:
        raise HTTPException(status_code=401, detail="Invalid or expired session")

    return result
