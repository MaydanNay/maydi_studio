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

SEED_PROJECTS: list[dict[str, Any]] = [
    {
        "slug": "mimora",
        "name": "mimora",
        "tag": "AI-симуляция",
        "blurb": "Симулируй реальность до того как она случится",
        "headlineLines": ["Симулируй реальность", "до того как", "она случится"],
        "url": "https://mimora.io/",
        "year": "2025",
        "role": "Product · AI-симуляция",
        "note": (
            "Прогони решение через AI-население до запуска. Узнай реакцию, возражения и получи "
            "версию, которая сработает - без живого трафика и недель A/B."
        ),
        "galleryText": [
            "mimora читает лендинг как ЛПР — зона за зоной. Более 100 AI-респондентов с профилем вашей ЦА: не опросы и не guesswork, а симуляция поведения до запуска трафика.",
            "На выходе — возражения, слабые места воронки и версия, которую имеет смысл вести в рекламу. Это ядро метода maydiStudio: тот же движок питает AI-прожарку и разборы клиентских проектов.",
        ],
        "hero": "/projects/mimora.png",
        "heroSize": "16vw",
        "heroTone": "dark",
        "gallery": ["/projects/mimora-2.jpg", "/projects/mimora-3.jpg", "/projects/mimora-4.jpg"],
        "preview": {"w": 360, "h": 200},
    },
    {
        "slug": "origanima",
        "name": "origanima",
        "tag": "AI-конвейеры",
        "blurb": "Десятки готовых AI-шаблонов для бизнеса",
        "headlineLines": ["Десятки готовых", "AI-шаблонов", "для бизнеса"],
        "url": "https://origanima.com/",
        "year": "2026",
        "role": "Product · AI-конвейеры",
        "note": (
            "Примерка, видео, карточки маркетплейсов, постеры. Собери конвейер из нод один раз - "
            "бренд-кит закреплён, дальше только Run."
        ),
        "galleryText": [
            "origanima — платформа AI-конвейеров: примерка, видео, карточки маркетплейсов, постеры. Десятки шаблонов из нод — бренд-кит закрепляется один раз, дальше только Run.",
            "Закрывает слой контент-продакшна в экосистеме maydiStudio. mimora показывает, что менять в оффере — origanima помогает быстро упаковать это в визуал.",
        ],
        "hero": "/projects/origanima.jpg",
        "heroSize": "11.5vw",
        "heroTone": "dark",
        "gallery": [
            "/projects/origanima-2.png",
            "/projects/origanima-3.png",
            "/projects/origanima-4.png",
        ],
        "preview": {"w": 210, "h": 268},
    },
    {
        "slug": "eichholtz",
        "name": "Eichholtz",
        "tag": "E-commerce",
        "blurb": "Премиальная мебель из Нидерландов",
        "headlineLines": ["Премиальная мебель", "из Нидерландов", "для Казахстана"],
        "url": "https://eichholtz.kz/",
        "year": "2026",
        "role": "Development · E-commerce",
        "note": (
            "Официальный интернет-магазин бренда Eichholtz в Казахстане. Каталог дизайнерской "
            "мебели, света и аксессуаров премиум-класса."
        ),
        "galleryText": [
            "Eichholtz — официальная цифровая витрина премиального бренда в Казахстане. Каталог коллекций, детальные карточки, editorial-подача под высокий чек.",
            "Клиентский кейс maydiStudio рядом с собственными AI-продуктами: показываем, что делаем и продукт, и коммерческие воронки под ключ.",
        ],
        "hero": "/projects/eichholtz.jpg",
        "heroSize": "14vw",
        "heroTone": "dark",
        "gallery": [],
        "preview": {"w": 360, "h": 262},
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
