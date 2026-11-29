"""Project persistence in SQLite."""

from __future__ import annotations

import json
import re
import sqlite3
from datetime import datetime, timezone
from typing import Any

from app.config import Settings
from app.db import connect


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def slugify(value: str) -> str:
    value = value.strip().lower()
    value = re.sub(r"[^a-z0-9а-яё]+", "-", value, flags=re.IGNORECASE)
    value = re.sub(r"^-+|-+$", "", value)
    value = re.sub(r"-+", "-", value)
    return value


def _row_to_project(row: sqlite3.Row) -> dict[str, Any]:
    try:
        lines = json.loads(row["headline_lines"] or "[]")
    except json.JSONDecodeError:
        lines = []
    try:
        gallery_text = json.loads(row["gallery_text"] or '["",""]')
    except json.JSONDecodeError:
        gallery_text = ["", ""]
    try:
        gallery = json.loads(row["gallery"] or "[]")
    except json.JSONDecodeError:
        gallery = []
    if not isinstance(lines, list):
        lines = []
    if not isinstance(gallery, list):
        gallery = []
    if not isinstance(gallery_text, list) or len(gallery_text) < 2:
        gallery_text = ["", ""]
    return {
        "slug": row["slug"],
        "name": row["name"],
        "tag": row["tag"],
        "blurb": row["blurb"],
        "headlineLines": [str(x) for x in lines],
        "url": row["url"],
        "year": row["year"],
        "role": row["role"],
        "note": row["note"],
        "galleryText": [str(gallery_text[0]), str(gallery_text[1])],
        "hero": row["hero"],
        "heroSize": row["hero_size"],
        "heroTone": row["hero_tone"] if row["hero_tone"] in ("dark", "light") else "dark",
        "overlay": row["overlay"] or None,
        "gallery": [str(x) for x in gallery],
        "preview": {"w": int(row["preview_w"] or 360), "h": int(row["preview_h"] or 220)},
        "sortOrder": int(row["sort_order"] or 0),
    }


def list_projects(settings: Settings) -> list[dict[str, Any]]:
    with connect(settings) as conn:
        rows = conn.execute(
            "SELECT * FROM projects ORDER BY sort_order ASC, slug ASC"
        ).fetchall()
    return [_row_to_project(r) for r in rows]


def get_project(settings: Settings, slug: str) -> dict[str, Any] | None:
    with connect(settings) as conn:
        row = conn.execute("SELECT * FROM projects WHERE slug = ?", (slug,)).fetchone()
    return _row_to_project(row) if row else None


def upsert_project(
    settings: Settings,
    data: dict[str, Any],
    *,
    previous_slug: str | None = None,
) -> dict[str, Any]:
    slug = slugify(str(data.get("slug") or data.get("name") or ""))
    if not slug:
        raise ValueError("Укажите название или slug")
    name = str(data.get("name") or "").strip()
    if not name:
        raise ValueError("Укажите название проекта")
    hero = str(data.get("hero") or "").strip()
    if not hero:
        raise ValueError("Нужна обложка (фото или видео)")

    headline = data.get("headlineLines") or []
    if not isinstance(headline, list):
        headline = []
    headline = [str(x).strip() for x in headline if str(x).strip()]

    gallery = data.get("gallery") or []
    if not isinstance(gallery, list):
        gallery = []
    gallery = [str(x) for x in gallery if str(x).strip()]

    gallery_text = data.get("galleryText") or ["", ""]
    if not isinstance(gallery_text, list):
        gallery_text = ["", ""]
    gallery_text = [str(gallery_text[0] if len(gallery_text) > 0 else ""), str(gallery_text[1] if len(gallery_text) > 1 else "")]

    preview = data.get("preview") or {}
    preview_w = int(preview.get("w") or 360)
    preview_h = int(preview.get("h") or 220)
    tone = data.get("heroTone") if data.get("heroTone") in ("dark", "light") else "dark"
    overlay = str(data.get("overlay") or "").strip() or None
    now = _now()
    old_slug = previous_slug or slug

    with connect(settings) as conn:
        clash = conn.execute(
            "SELECT slug FROM projects WHERE slug = ? AND slug != ?",
            (slug, old_slug),
        ).fetchone()
        if clash:
            raise ValueError(f"Slug «{slug}» уже занят")

        existing = conn.execute(
            "SELECT sort_order, created_at FROM projects WHERE slug = ?",
            (old_slug,),
        ).fetchone()

        if existing:
            sort_order = int(existing["sort_order"])
            created_at = existing["created_at"]
            if old_slug != slug:
                conn.execute("DELETE FROM projects WHERE slug = ?", (old_slug,))
        else:
            max_row = conn.execute("SELECT COALESCE(MAX(sort_order), -1) AS m FROM projects").fetchone()
            sort_order = int(max_row["m"]) + 1
            created_at = now

        conn.execute(
            """
            INSERT INTO projects (
              slug, name, tag, blurb, headline_lines, url, year, role, note,
              gallery_text, hero, hero_size, hero_tone, overlay, gallery,
              preview_w, preview_h, sort_order, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(slug) DO UPDATE SET
              name=excluded.name,
              tag=excluded.tag,
              blurb=excluded.blurb,
              headline_lines=excluded.headline_lines,
              url=excluded.url,
              year=excluded.year,
              role=excluded.role,
              note=excluded.note,
              gallery_text=excluded.gallery_text,
              hero=excluded.hero,
              hero_size=excluded.hero_size,
              hero_tone=excluded.hero_tone,
              overlay=excluded.overlay,
              gallery=excluded.gallery,
              preview_w=excluded.preview_w,
              preview_h=excluded.preview_h,
              updated_at=excluded.updated_at
            """,
            (
                slug,
                name,
                str(data.get("tag") or "").strip(),
                str(data.get("blurb") or "").strip(),
                json.dumps(headline, ensure_ascii=False),
                str(data.get("url") or "").strip(),
                str(data.get("year") or "").strip(),
                str(data.get("role") or "").strip(),
                str(data.get("note") or "").strip(),
                json.dumps(gallery_text, ensure_ascii=False),
                hero,
                str(data.get("heroSize") or "14vw").strip() or "14vw",
                tone,
                overlay,
                json.dumps(gallery, ensure_ascii=False),
                preview_w,
                preview_h,
                sort_order,
                created_at,
                now,
            ),
        )
        conn.commit()

    project = get_project(settings, slug)
    assert project is not None
    return project


def delete_project(settings: Settings, slug: str) -> bool:
    with connect(settings) as conn:
        cur = conn.execute("DELETE FROM projects WHERE slug = ?", (slug,))
        conn.commit()
        return cur.rowcount > 0


def move_project(settings: Settings, slug: str, direction: int) -> list[dict[str, Any]]:
    if direction not in (-1, 1):
        raise ValueError("direction must be -1 or 1")

    with connect(settings) as conn:
        rows = conn.execute(
            "SELECT slug, sort_order FROM projects ORDER BY sort_order ASC, slug ASC"
        ).fetchall()
        slugs = [r["slug"] for r in rows]
        try:
            i = slugs.index(slug)
        except ValueError as exc:
            raise ValueError("Project not found") from exc
        j = i + direction
        if j < 0 or j >= len(slugs):
            return list_projects(settings)

        a, b = slugs[i], slugs[j]
        order_a = rows[i]["sort_order"]
        order_b = rows[j]["sort_order"]
        # Swap sort orders; if equal, resequence
        if order_a == order_b:
            for idx, s in enumerate(slugs):
                conn.execute("UPDATE projects SET sort_order = ? WHERE slug = ?", (idx, s))
            rows = conn.execute(
                "SELECT slug, sort_order FROM projects ORDER BY sort_order ASC, slug ASC"
            ).fetchall()
            slugs = [r["slug"] for r in rows]
            i = slugs.index(slug)
            j = i + direction
            order_a = rows[i]["sort_order"]
            order_b = rows[j]["sort_order"]
            a, b = slugs[i], slugs[j]

        conn.execute("UPDATE projects SET sort_order = ? WHERE slug = ?", (order_b, a))
        conn.execute("UPDATE projects SET sort_order = ? WHERE slug = ?", (order_a, b))
        conn.commit()

    return list_projects(settings)


def reset_to_seed(settings: Settings, seed: list[dict[str, Any]]) -> list[dict[str, Any]]:
    with connect(settings) as conn:
        conn.execute("DELETE FROM projects")
        conn.commit()

    for i, item in enumerate(seed):
        project = upsert_project(settings, item, previous_slug=None)
        with connect(settings) as conn:
            conn.execute(
                "UPDATE projects SET sort_order = ? WHERE slug = ?",
                (i, project["slug"]),
            )
            conn.commit()
    return list_projects(settings)


def count_projects(settings: Settings) -> int:
    with connect(settings) as conn:
        row = conn.execute("SELECT COUNT(*) AS c FROM projects").fetchone()
    return int(row["c"])
