import uuid
from fastapi import APIRouter, Request, Depends, HTTPException
from fastapi.responses import RedirectResponse

from sqlalchemy.orm import Session
from sqlalchemy import text

from app.database import get_db
from app.auth.dependencies import get_current_user
from app.auth.google_oauth import get_google_auth_url, exchange_code_for_user
from app.auth.sessions import create_session, delete_session


router = APIRouter(prefix="/auth")

@router.get("/me")
def me(current_user=Depends(get_current_user)):
    return {
        "email": current_user.email,
        "provider": "google"
    }


@router.get("/google/start")
def google_start():
    return RedirectResponse(get_google_auth_url())

@router.get("/google/callback")
def google_callback(
    code: str,
    db: Session = Depends(get_db)
):
    user_info = exchange_code_for_user(code)

    user = db.execute(
        text("""
            SELECT id FROM users
            WHERE oauth_provider = :provider
            AND provider_user_id = :provider_user_id
        """),
        {
            "provider": user_info["provider"],
            "provider_user_id": user_info["provider_user_id"],
        }
    ).fetchone()



    if not user:
        user_id = uuid.uuid4()
        db.execute(
            text("""
                INSERT INTO users (id, email, oauth_provider, provider_user_id)
                VALUES (:id, :email, :provider, :provider_user_id)
            """),
            {
                "id": user_id,
                "email": user_info["email"],
                "provider": "google",
                "provider_user_id": user_info["provider_user_id"],
            }
        )


        db.commit()
    else:
        user_id = user.id

    session_id = create_session(db, user_id)

    response = RedirectResponse(url="/auth/callback?success=true")
    response.set_cookie(
        key="session_id",
        value=str(session_id),
        httponly=True,
        secure=False,
        samesite="lax",
    )

    return response


@router.post("/logout")
def logout(
    request: Request,
    db: Session = Depends(get_db)
):
    session_id = request.cookies.get("session_id")
    if session_id:
        delete_session(db, session_id)

    response = RedirectResponse(url="/auth")
    response.delete_cookie("session_id")
    return response
