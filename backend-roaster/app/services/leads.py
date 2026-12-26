"""Lead capture persistence + optional Telegram notify."""

from __future__ import annotations

import json
import re
import logging
from datetime import datetime, timezone
from typing import Any
from uuid import uuid4

import httpx

from app.config import Settings
from app.db import connect
from app.schemas import LeadRequest

logger = logging.getLogger(__name__)


class LeadStoreError(Exception):
    """Raised when a lead cannot be persisted."""


def _telegram_text(lead_id: str, body: LeadRequest) -> str:
    lines = [
        "🔥 New lead - mimora",
        f"id: {lead_id}",
        f"source: {body.source}",
        f"name: {body.name}",
        f"contact: {body.contact}",
    ]
    if body.email:
        lines.append(f"email: {body.email}")
    if body.plan:
        lines.append(f"plan: {body.plan}")
    if body.roast_source:
        lines.append(f"roast: {body.roast_source}")
    if body.niche:
        lines.append(f"niche: {body.niche}")
    if body.buyer_role:
        lines.append(f"buyer: {body.buyer_role}")
    if body.partner_mode:
        lines.append(f"partner mode: {body.partner_mode}")
    if body.note:
        lines.append(f"note: {body.note[:500]}")
    if body.objection_titles:
        lines.append("objections:")
        for i, title in enumerate(body.objection_titles[:5], start=1):
            lines.append(f"  {i}. {title}")
    return "\n".join(lines)


def _chat_ids(raw: str | None) -> list[str]:
    """TELEGRAM_CHAT_ID: один ID или несколько через запятую, точку с запятой или пробел."""
    seen: list[str] = []
    for part in re.split(r"[,;\s]+", raw or ""):
        part = part.strip()
        if part and part not in seen:
            seen.append(part)
    return seen


async def _notify_telegram(settings: Settings, text: str) -> bool:
    """Отправляет заявку всем получателям. True, если дошло хотя бы одному."""
    token = (settings.telegram_bot_token or "").strip()
    chat_ids = _chat_ids(settings.telegram_chat_id)
    if not token or not chat_ids:
        return False

    url = f"https://api.telegram.org/bot{token}/sendMessage"
    delivered = False
    async with httpx.AsyncClient(timeout=10.0) as client:
        for chat_id in chat_ids:
            try:
                resp = await client.post(url, json={"chat_id": chat_id, "text": text})
                resp.raise_for_status()
                delivered = True
            except httpx.HTTPError as exc:
                logger.warning("Telegram notify to %s failed: %s", chat_id, exc)
    return delivered


async def save_lead(body: LeadRequest, settings: Settings, *, ip: str) -> dict[str, Any]:
    lead_id = uuid4().hex[:12]
    created_at = datetime.now(timezone.utc).isoformat()

    try:
        with connect(settings) as conn:
            conn.execute(
                """
                INSERT INTO leads (
                  id, created_at, ip, name, contact, source, roast_source,
                  objection_titles, niche, buyer_role, note, partner_mode, plan, email
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    lead_id,
                    created_at,
                    ip,
                    body.name,
                    body.contact,
                    body.source,
                    body.roast_source,
                    json.dumps(body.objection_titles, ensure_ascii=False),
                    body.niche,
                    body.buyer_role,
                    body.note,
                    body.partner_mode,
                    body.plan,
                    body.email,
                ),
            )
            conn.commit()
    except Exception as exc:
        raise LeadStoreError(f"Failed to persist lead: {exc}") from exc

    notified = await _notify_telegram(settings, _telegram_text(lead_id, body))
    logger.info(
        "lead saved id=%s source=%s telegram=%s",
        lead_id,
        body.source,
        notified,
    )
    return {"id": lead_id, "telegram_notified": notified}


def list_leads(settings: Settings, *, limit: int = 200) -> list[dict[str, Any]]:
    limit = max(1, min(limit, 500))
    with connect(settings) as conn:
        rows = conn.execute(
            "SELECT * FROM leads ORDER BY created_at DESC LIMIT ?",
            (limit,),
        ).fetchall()
    out: list[dict[str, Any]] = []
    for row in rows:
        titles = json.loads(row["objection_titles"] or "[]")
        out.append(
            {
                "id": row["id"],
                "createdAt": row["created_at"],
                "ip": row["ip"],
                "name": row["name"],
                "contact": row["contact"],
                "source": row["source"],
                "roastSource": row["roast_source"],
                "objectionTitles": titles,
                "niche": row["niche"],
                "buyerRole": row["buyer_role"],
                "note": row["note"],
                "partnerMode": row["partner_mode"],
                "plan": row["plan"],
                "email": row["email"],
            }
        )
    return out
