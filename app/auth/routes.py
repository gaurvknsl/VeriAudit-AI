import base64
import hashlib
import os
import secrets
from urllib.parse import urlsplit
import uuid

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import JSONResponse, RedirectResponse
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.auth import google_oauth
from app.auth.dependencies import get_current_user
from app.auth.sessions import SESSION_COOKIE, SESSION_TTL, create_session, delete_session
from app.database import get_db

router = APIRouter(prefix="/auth")
FLOW_COOKIE = "veriaudit_oauth_flow"
NEXT_PAGES = {"/home", "/dashboard", "/decision/approved", "/decision/rejected"}
FLOW_PATH = google_oauth.CALLBACK_PATH


def app_origin():
    origin = os.getenv("APP_URL", "http://localhost:3000").rstrip("/")
    parts = urlsplit(origin)
    if (
        not parts.hostname or parts.username or parts.password or parts.path
        or parts.query or parts.fragment
        or (parts.scheme != "https" and not (
            parts.scheme == "http" and parts.hostname in {"localhost", "127.0.0.1", "::1"}
        ))
    ):
        raise HTTPException(status_code=503, detail="Sign-in is not configured.")
    return origin


def safe_next(value):
    return value if value in NEXT_PAGES else "/home"


def finish_oauth(origin, destination):
    response = RedirectResponse(origin + destination, status_code=303)
    response.headers["Cache-Control"] = "no-store"
    response.delete_cookie(
        FLOW_COOKIE, path=FLOW_PATH, httponly=True, samesite="lax",
        secure=origin.startswith("https://"),
    )
    return response


@router.get("/me")
def me(current_user=Depends(get_current_user)):
    return JSONResponse(
        {"user": {"email": current_user.email, "provider": "google"}},
        headers={"Cache-Control": "no-store"},
    )


@router.get("/google/start")
def google_start(next: str = "/home"):
    origin = app_origin()
    state, nonce, verifier = (secrets.token_urlsafe(32) for _ in range(3))
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip("=")
    try:
        destination = google_oauth.authorization_url(origin, state, nonce, challenge)
    except google_oauth.GoogleSignInError:
        return finish_oauth(origin, "/auth?error=not_configured")
    response = RedirectResponse(destination, status_code=303)
    response.headers["Cache-Control"] = "no-store"
    response.set_cookie(
        FLOW_COOKIE, "|".join((state, nonce, verifier, safe_next(next))),
        path=FLOW_PATH, max_age=600, httponly=True, samesite="lax",
        secure=origin.startswith("https://"),
    )
    return response


def user_for_identity(db, identity):
    query = text("""
        SELECT id FROM users WHERE oauth_provider = 'google' AND provider_user_id = :subject
    """)
    params = {"subject": identity.subject}
    existing = db.execute(query, params).first()
    if existing:
        return existing.id
    user_id = str(uuid.uuid4())
    try:
        db.execute(
            text("""
                INSERT INTO users (id, email, oauth_provider, provider_user_id)
                VALUES (:id, :email, 'google', :subject)
            """),
            {"id": user_id, "email": identity.email, **params},
        )
    except IntegrityError:
        db.rollback()
        existing = db.execute(query, params).first()
        if existing:
            return existing.id
        # Do not link an existing account merely because the email matches.
        raise google_oauth.GoogleSignInError("This identity could not be registered.")
    return user_id


@router.get("/google/callback")
def google_callback(
    request: Request, code: str = "", state: str = "", error: str = "",
    db: Session = Depends(get_db),
):
    origin = app_origin()
    flow = request.cookies.get(FLOW_COOKIE, "").split("|")
    if error or not code or len(flow) != 4 or not state:
        return finish_oauth(origin, "/auth?error=sign_in")
    expected_state, nonce, verifier, next_page = flow
    if not secrets.compare_digest(state.encode(), expected_state.encode()):
        return finish_oauth(origin, "/auth?error=sign_in")
    try:
        identity = google_oauth.exchange_code(origin, code, nonce, verifier)
        user_id = user_for_identity(db, identity)
    except google_oauth.GoogleSignInError:
        return finish_oauth(origin, "/auth?error=sign_in")

    if prior := request.cookies.get(SESSION_COOKIE):
        delete_session(db, prior)
    session_id = create_session(db, user_id)
    db.commit()

    response = finish_oauth(origin, safe_next(next_page))
    response.set_cookie(
        key=SESSION_COOKIE, value=session_id, httponly=True, samesite="lax",
        secure=origin.startswith("https://"), max_age=int(SESSION_TTL.total_seconds()),
    )
    return response


@router.post("/logout")
def logout(request: Request, db: Session = Depends(get_db)):
    origin = app_origin()
    if session_id := request.cookies.get(SESSION_COOKIE):
        delete_session(db, session_id)
        db.commit()
    response = JSONResponse({"ok": True}, headers={"Cache-Control": "no-store"})
    response.delete_cookie(
        SESSION_COOKIE, httponly=True, samesite="lax", secure=origin.startswith("https://"),
    )
    return response
