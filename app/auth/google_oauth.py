"""OAuth provider boundary: only Google-verified claims leave this module."""

from dataclasses import dataclass
import os
from urllib.parse import urlencode

from google.auth import exceptions
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
import requests

CALLBACK_PATH = "/api/auth/google/callback"


@dataclass(frozen=True)
class VerifiedGoogleIdentity:
    subject: str
    email: str


class GoogleSignInError(Exception):
    """The provider could not verify the sign-in."""


def client_config() -> tuple[str, str]:
    client_id = os.getenv("GOOGLE_CLIENT_ID")
    secret = os.getenv("GOOGLE_CLIENT_SECRET")
    if not client_id or not secret:
        raise GoogleSignInError("Google sign-in is not configured.")
    return client_id, secret


def authorization_url(app_url: str, state: str, nonce: str, challenge: str) -> str:
    client_id, _ = client_config()
    return "https://accounts.google.com/o/oauth2/v2/auth?" + urlencode({
        "client_id": client_id,
        "redirect_uri": app_url + CALLBACK_PATH,
        "response_type": "code",
        "scope": "openid email",
        "state": state,
        "nonce": nonce,
        "code_challenge": challenge,
        "code_challenge_method": "S256",
    })


def exchange_code(
    app_url: str, code: str, nonce: str, verifier: str
) -> VerifiedGoogleIdentity:
    client_id, secret = client_config()
    try:
        response = requests.post(
            "https://oauth2.googleapis.com/token",
            data={
                "code": code,
                "client_id": client_id,
                "client_secret": secret,
                "redirect_uri": app_url + CALLBACK_PATH,
                "grant_type": "authorization_code",
                "code_verifier": verifier,
            },
            timeout=10,
            allow_redirects=False,
        )
        if response.status_code != 200:
            raise GoogleSignInError("The provider did not return a token.")
        token = response.json()["id_token"]
        if not isinstance(token, str):
            raise GoogleSignInError("The provider did not return a token.")
        transport = google_requests.Request()
        claims = id_token.verify_oauth2_token(
            token, lambda *args, **kwargs: transport(*args, **{**kwargs, "timeout": 10}),
            audience=client_id,
        )
    except (ValueError, KeyError, TypeError, requests.RequestException, exceptions.GoogleAuthError) as exc:
        raise GoogleSignInError("The provider could not verify the sign-in.") from exc

    subject, email = claims.get("sub"), claims.get("email")
    if (
        claims.get("nonce") != nonce or claims.get("email_verified") is not True
        or not isinstance(subject, str) or not subject.strip()
        or not isinstance(email, str) or not email.strip()
    ):
        raise GoogleSignInError("The provider did not verify the account.")
    return VerifiedGoogleIdentity(subject, email.strip().lower())
