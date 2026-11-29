"""Signed admin session cookies (HMAC)."""

from __future__ import annotations

import hashlib
import hmac
import secrets
import time
from dataclasses import dataclass

from fastapi import HTTPException, Request, Response, status

from app.config import Settings

COOKIE_NAME = "mimora_admin"


@dataclass(frozen=True)
class AdminSession:
    issued_at: int


def _secret(settings: Settings) -> bytes:
    raw = (settings.admin_session_secret or settings.admin_password or "dev").encode("utf-8")
    return hashlib.sha256(raw).digest()


def create_session_token(settings: Settings) -> str:
    issued = int(time.time())
    nonce = secrets.token_hex(8)
    payload = f"{issued}.{nonce}"
    sig = hmac.new(_secret(settings), payload.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{payload}.{sig}"


def parse_session_token(token: str, settings: Settings) -> AdminSession | None:
    try:
        issued_s, nonce, sig = token.split(".", 2)
        issued = int(issued_s)
    except ValueError:
        return None

    payload = f"{issued}.{nonce}"
    expected = hmac.new(_secret(settings), payload.encode("utf-8"), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, sig):
        return None

    max_age = settings.admin_session_days * 24 * 60 * 60
    if issued < int(time.time()) - max_age:
        return None
    return AdminSession(issued_at=issued)


def set_session_cookie(response: Response, settings: Settings, token: str) -> None:
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        secure=settings.secure_cookies,
        max_age=settings.admin_session_days * 24 * 60 * 60,
        path="/",
    )


def clear_session_cookie(response: Response, settings: Settings | None = None) -> None:
    secure = settings.secure_cookies if settings else False
    response.delete_cookie(
        key=COOKIE_NAME,
        path="/",
        samesite="lax",
        secure=secure,
    )


def verify_password(settings: Settings, password: str) -> bool:
    expected = settings.admin_password or ""
    if not expected:
        return False
    # Hash first so compare_digest always sees equal-length digests
    # (raw compare_digest raises if lengths differ).
    left = hashlib.sha256(password.encode("utf-8")).digest()
    right = hashlib.sha256(expected.encode("utf-8")).digest()
    return hmac.compare_digest(left, right)


def require_admin(request: Request, settings: Settings) -> AdminSession:
    token = request.cookies.get(COOKIE_NAME)
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Unauthorized")
    session = parse_session_token(token, settings)
    if not session:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Unauthorized")
    return session
