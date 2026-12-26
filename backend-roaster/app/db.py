"""SQLite connection helpers and schema bootstrap."""

from __future__ import annotations

import sqlite3
from pathlib import Path

from app.config import Settings

_SCHEMA = """
CREATE TABLE IF NOT EXISTS projects (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tag TEXT NOT NULL DEFAULT '',
  blurb TEXT NOT NULL DEFAULT '',
  headline_lines TEXT NOT NULL DEFAULT '[]',
  url TEXT NOT NULL DEFAULT '',
  year TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  gallery_text TEXT NOT NULL DEFAULT '["",""]',
  hero TEXT NOT NULL DEFAULT '',
  hero_size TEXT NOT NULL DEFAULT '14vw',
  hero_tone TEXT NOT NULL DEFAULT 'dark',
  overlay TEXT,
  gallery TEXT NOT NULL DEFAULT '[]',
  preview_w INTEGER NOT NULL DEFAULT 360,
  preview_h INTEGER NOT NULL DEFAULT 220,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  ip TEXT,
  name TEXT NOT NULL,
  contact TEXT NOT NULL,
  source TEXT NOT NULL,
  roast_source TEXT,
  objection_titles TEXT NOT NULL DEFAULT '[]',
  niche TEXT,
  buyer_role TEXT,
  note TEXT,
  partner_mode TEXT,
  plan TEXT,
  email TEXT
);

CREATE INDEX IF NOT EXISTS idx_projects_sort ON projects(sort_order);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at DESC);
"""


def db_path(settings: Settings) -> Path:
    path = Path(settings.database_path)
    if not path.is_absolute():
        path = Path(__file__).resolve().parent.parent / path
    path.parent.mkdir(parents=True, exist_ok=True)
    return path


def uploads_dir(settings: Settings) -> Path:
    path = Path(settings.uploads_dir)
    if not path.is_absolute():
        path = Path(__file__).resolve().parent.parent / path
    path.mkdir(parents=True, exist_ok=True)
    return path


def connect(settings: Settings) -> sqlite3.Connection:
    conn = sqlite3.connect(db_path(settings), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    conn.execute("PRAGMA journal_mode = WAL")
    return conn


def _ensure_lead_columns(conn: sqlite3.Connection) -> None:
    """Старые базы создавались без части колонок заявки: добавляем, данные не трогаем."""
    existing = {row["name"] for row in conn.execute("PRAGMA table_info(leads)")}
    for column in ("note", "partner_mode", "plan", "email"):
        if column not in existing:
            conn.execute(f"ALTER TABLE leads ADD COLUMN {column} TEXT")


def init_db(settings: Settings) -> None:
    with connect(settings) as conn:
        conn.executescript(_SCHEMA)
        _ensure_lead_columns(conn)
        conn.commit()
