"""Media upload helpers."""

from __future__ import annotations

import re
import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile, status

from app.config import Settings
from app.db import uploads_dir

ALLOWED_EXT = {
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
    ".gif",
    ".mp4",
    ".webm",
    ".mov",
    ".m4v",
}

MAX_UPLOAD_BYTES = 25 * 1024 * 1024


def _safe_ext(filename: str | None) -> str:
    name = (filename or "").strip().lower()
    ext = Path(name).suffix
    if ext not in ALLOWED_EXT:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type: {ext or '(none)'}",
        )
    return ext


async def save_upload(file: UploadFile, settings: Settings, api_prefix: str) -> str:
    ext = _safe_ext(file.filename)
    content_type = (file.content_type or "").split(";")[0].strip().lower()
    if content_type and not (
        content_type.startswith("image/") or content_type.startswith("video/")
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported content type: {content_type}",
        )

    data = await file.read()
    if not data:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Empty file")
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File too large (max 25MB)",
        )

    stem = re.sub(r"[^a-zA-Z0-9_-]+", "", Path(file.filename or "file").stem)[:40] or "file"
    filename = f"{stem}-{uuid.uuid4().hex[:10]}{ext}"
    dest = uploads_dir(settings) / filename
    dest.write_bytes(data)
    return f"{api_prefix.rstrip('/')}/media/{filename}"
