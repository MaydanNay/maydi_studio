"""Default portfolio seed + optional leads.jsonl import."""

from __future__ import annotations

import json
import logging
from pathlib import Path
from typing import Any

from app.config import Settings
from app.db import connect
from app.services import projects as projects_service

logger = logging.getLogger(__name__)

# Keep in sync with maydi_studio/src/lib/projects.ts SEED_PROJECTS (asset paths on disk).
SEED_PROJECTS: list[dict[str, Any]] = [
    {
        "slug": "mimora",
        "name": "mimora",
        "tag": "AI-симуляция",
        "blurb": "Симулируй реальность до того как она случится",
        "headlineLines": ["Симулируй реальность", "до того как", "она случится"],
        "url": "https://mimora.io/",
        "year": "2025",
        "role": "Product · Тест до рекламы",
        "note": (
            "Проверяете оффер и креатив на AI-аудитории до первого ₸ в трафик. "
            "Тот же движок, что AI-прожарка на этом сайте."
        ),
        "galleryText": [
            "mimora читает лендинг как ЛПР — зона за зоной. 100+ AI-респондентов с профилем вашей ЦА, score ≥ 0.75 до запуска рекламы.",
            "На выходе — возражения, слабые места воронки и версия для трафика. Ядро метода mimora.",
        ],
        "hero": "/projects/mimora.webp",
        "heroSize": "16vw",
        "heroTone": "dark",
        "gallery": [
            "/projects/mimora-2.webp",
            "/projects/mimora-3.webp",
            "/projects/mimora-4.webp",
        ],
        "preview": {"w": 360, "h": 200},
    },
]


def seed_projects_if_empty(settings: Settings) -> None:
    if projects_service.count_projects(settings) > 0:
        return
    logger.info("Seeding default projects into SQLite")
    for i, item in enumerate(SEED_PROJECTS):
        project = projects_service.upsert_project(settings, item)
        with connect(settings) as conn:
            conn.execute(
                "UPDATE projects SET sort_order = ? WHERE slug = ?",
                (i, project["slug"]),
            )
            conn.commit()


def import_leads_jsonl_if_needed(settings: Settings) -> None:
    path = Path(settings.leads_file)
    if not path.is_absolute():
        path = Path(__file__).resolve().parent.parent / path
    if not path.exists():
        return

    with connect(settings) as conn:
        existing = conn.execute("SELECT COUNT(*) AS c FROM leads").fetchone()
        if int(existing["c"]) > 0:
            return

        imported = 0
        try:
            for line in path.read_text(encoding="utf-8").splitlines():
                line = line.strip()
                if not line:
                    continue
                try:
                    record = json.loads(line)
                except json.JSONDecodeError:
                    continue
                lead_id = str(record.get("id") or "")
                if not lead_id:
                    continue
                titles = record.get("objection_titles") or []
                conn.execute(
                    """
                    INSERT OR IGNORE INTO leads (
                      id, created_at, ip, name, contact, source, roast_source,
                      objection_titles, niche, buyer_role
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        lead_id,
                        str(record.get("created_at") or ""),
                        record.get("ip"),
                        str(record.get("name") or ""),
                        str(record.get("contact") or ""),
                        str(record.get("source") or "other"),
                        record.get("roast_source"),
                        json.dumps(titles, ensure_ascii=False),
                        record.get("niche"),
                        record.get("buyer_role"),
                    ),
                )
                imported += 1
            conn.commit()
            if imported:
                logger.info("Imported %s leads from %s", imported, path)
        except OSError as exc:
            logger.warning("Could not import leads.jsonl: %s", exc)
