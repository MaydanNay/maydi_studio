"""Unit tests for scraper hygiene, prioritization, rate limit, and roast normalize."""

from __future__ import annotations

import asyncio

import pytest

from app.services.rate_limit import RateLimitExceeded, SlidingWindowRateLimiter
from app.services.roaster import _map_severity, _normalize_objections
from app.services.scraper import (
    UnsafeUrlError,
    looks_like_url,
    normalize_url,
    prioritize_content,
)


def test_looks_like_url_accepts_bare_domain_and_https() -> None:
    assert looks_like_url("mimora.io")
    assert looks_like_url("https://mimora.io/pricing")
    assert looks_like_url("www.example.com/path?x=1")
    assert not looks_like_url("просто текст оффера про ROI")
    assert not looks_like_url("ftp://example.com")


def test_normalize_url_auto_https() -> None:
    url = asyncio.run(normalize_url("example.com/path"))
    assert url == "https://example.com/path"


@pytest.mark.parametrize(
    "bad",
    [
        "http://127.0.0.1",
        "http://localhost",
        "http://10.0.0.5",
        "http://192.168.1.1",
        "http://169.254.169.254",
    ],
)
def test_normalize_url_blocks_private(bad: str) -> None:
    with pytest.raises(UnsafeUrlError):
        asyncio.run(normalize_url(bad))


def test_prioritize_content_keeps_pricing_and_cta() -> None:
    hero = "A" * 2000
    pricing = "\n## Pricing\nЦена от 49 000₽/мес с прозрачным ROI.\n"
    filler = "B" * 8000
    cta = "\n## Контакт\nЗапишитесь на демо сегодня.\n"
    text = hero + pricing + filler + cta
    out = prioritize_content(text, max_chars=4000)
    assert len(out) <= 4200
    assert "49 000" in out or "Pricing" in out
    assert "демо" in out or "footer" in out
    assert out.startswith("A")


def test_severity_mapping() -> None:
    assert _map_severity("high") == "HIGH"
    assert _map_severity("medium") == "MED"
    assert _map_severity("MED") == "MED"
    assert _map_severity("weird") == "MED"


def test_normalize_objections() -> None:
    payload = {
        "objections": [
            {"id": 1, "title": "T1", "severity": "high", "detail": "D1 «цитата»"},
            {"id": 2, "title": "T2", "severity": "low", "detail": "D2"},
            {"id": 3, "title": "T3", "severity": "medium", "detail": "D3"},
        ]
    }
    objs = _normalize_objections(payload, 3)
    assert [o.id for o in objs] == ["01", "02", "03"]
    assert objs[0].severity == "HIGH"
    assert objs[2].severity == "MED"


def test_rate_limiter_blocks_after_max() -> None:
    limiter = SlidingWindowRateLimiter(max_requests=2, window_seconds=60)
    limiter.check("1.2.3.4")
    limiter.check("1.2.3.4")
    with pytest.raises(RateLimitExceeded) as ei:
        limiter.check("1.2.3.4")
    assert ei.value.retry_after >= 1
    # other IP still allowed
    limiter.check("9.9.9.9")


def test_quality_requires_quotes() -> None:
    from app.schemas import RoastObjection
    from app.services.quality import QualityError, validate_objections_quality

    objs = [
        RoastObjection(
            id="01",
            title="Цена без якоря",
            severity="HIGH",
            detail="Нет прозрачной цены - CFO уйдёт.",
        ),
        RoastObjection(
            id="02",
            title="Слабый proof",
            severity="HIGH",
            detail="«Кейс +37%» без методологии - доверия нет.",
        ),
        RoastObjection(
            id="03",
            title="Размытый CTA",
            severity="MED",
            detail="«Запишитесь на демо» - неясно, что будет на звонке.",
        ),
    ]
    with pytest.raises(QualityError) as ei:
        validate_objections_quality(objs)
    assert any("quote" in i or "ёлочк" in i for i in ei.value.issues)


def test_quality_rejects_duplicate_axes() -> None:
    from app.schemas import RoastObjection
    from app.services.quality import QualityError, validate_objections_quality

    objs = [
        RoastObjection(
            id="01",
            title="Неясная цена",
            severity="HIGH",
            detail="«от 29 000₽» - скрытые расходы пугают CFO.",
        ),
        RoastObjection(
            id="02",
            title="Тариф непрозрачен",
            severity="HIGH",
            detail="«Тариф от 29к» без состава пакета - риск для бюджета.",
        ),
        RoastObjection(
            id="03",
            title="Слабый next step",
            severity="MED",
            detail="«Запишитесь на демо» - нет ясности следующего шага.",
        ),
    ]
    with pytest.raises(QualityError) as ei:
        validate_objections_quality(objs)
    assert any("duplicate" in i for i in ei.value.issues)


def test_quality_passes_diverse_quoted() -> None:
    from app.schemas import RoastObjection
    from app.services.quality import validate_objections_quality

    objs = [
        RoastObjection(
            id="01",
            title="ROI не доказан",
            severity="HIGH",
            detail="«+37% к сделкам» без базы сравнения - экономика покупки не сходится.",
        ),
        RoastObjection(
            id="02",
            title="Цена без TCO",
            severity="HIGH",
            detail="«от 29 000₽/мес» - CFO не видит полную стоимость владения.",
        ),
        RoastObjection(
            id="03",
            title="CTA размыт",
            severity="MED",
            detail="«Запишитесь на демо» - неясно, что будет на созвоне и сколько займёт.",
        ),
    ]
    validate_objections_quality(objs)


def test_icp_prompt_block() -> None:
    from app.schemas import IcpContext

    empty = IcpContext()
    assert "not provided" in empty.as_prompt_block()
    filled = IcpContext(niche="B2B EdTech", buyer_role="CFO", avg_check="80к")
    block = filled.as_prompt_block()
    assert "B2B EdTech" in block and "CFO" in block and "80к" in block


def test_save_lead_sqlite(tmp_path) -> None:
    import asyncio

    from app.config import Settings
    from app.db import init_db
    from app.schemas import LeadRequest
    from app.services import leads as leads_mod

    settings = Settings(
        openai_api_key="sk-test",
        database_path=str(tmp_path / "test.db"),
        uploads_dir=str(tmp_path / "uploads"),
        admin_password="test",
    )
    init_db(settings)

    async def _run() -> None:
        body = LeadRequest(
            name="Test",
            contact="@tester",
            source="ai_roaster",
            roast_source="https://example.com",
            objection_titles=["Цена", "Proof", "CTA"],
        )
        saved = await leads_mod.save_lead(body, settings, ip="1.1.1.1")
        assert saved["id"]
        assert saved["telegram_notified"] is False
        items = leads_mod.list_leads(settings)
        assert len(items) == 1
        assert items[0]["name"] == "Test"
        assert items[0]["source"] == "ai_roaster"
        assert "Цена" in items[0]["objectionTitles"]

    asyncio.run(_run())


def _lead_settings(tmp_path):
    from app.config import Settings
    from app.db import init_db

    settings = Settings(
        openai_api_key="sk-test",
        database_path=str(tmp_path / "test.db"),
        uploads_dir=str(tmp_path / "uploads"),
        admin_password="test",
    )
    init_db(settings)
    return settings


def test_partner_lead_saved_with_note_and_mode(tmp_path) -> None:
    import asyncio

    from app.schemas import LeadRequest
    from app.services import leads as leads_mod

    settings = _lead_settings(tmp_path)
    body = LeadRequest(
        name="Анна",
        contact="@anna",
        source="partner",
        buyer_role="Агентство",
        note="Ведём рекламу для кофеен и клиник",
        partner_mode="resale",
        consent=True,
    )

    async def _run() -> None:
        saved = await leads_mod.save_lead(body, settings, ip="2.2.2.2")
        assert saved["id"]
        items = leads_mod.list_leads(settings)
        assert items[0]["source"] == "partner"
        assert items[0]["buyerRole"] == "Агентство"
        assert items[0]["partnerMode"] == "resale"
        assert "кофеен" in items[0]["note"]

    asyncio.run(_run())
    assert "partner mode: resale" in leads_mod._telegram_text("x", body)


def test_partner_lead_requires_consent() -> None:
    import pytest
    from pydantic import ValidationError

    from app.schemas import LeadRequest

    with pytest.raises(ValidationError):
        LeadRequest(name="Анна", contact="@anna", source="partner")
    # Обычные заявки сайта согласия в поле не передают: они не ломаются.
    assert LeadRequest(name="Анна", contact="@anna", source="booking").consent is False


def test_init_db_adds_partner_columns_to_an_old_leads_table(tmp_path) -> None:
    import sqlite3

    from app.config import Settings
    from app.db import init_db

    path = tmp_path / "old.db"
    conn = sqlite3.connect(path)
    conn.execute(
        "CREATE TABLE leads (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, ip TEXT, name TEXT NOT NULL, "
        "contact TEXT NOT NULL, source TEXT NOT NULL, roast_source TEXT, "
        "objection_titles TEXT NOT NULL DEFAULT '[]', niche TEXT, buyer_role TEXT)"
    )
    conn.execute("INSERT INTO leads (id, created_at, name, contact, source) VALUES ('a','t','n','c','booking')")
    conn.commit()
    conn.close()

    settings = Settings(
        openai_api_key="sk-test", database_path=str(path), uploads_dir=str(tmp_path / "u"), admin_password="test"
    )
    init_db(settings)
    conn = sqlite3.connect(path)
    cols = {r[1] for r in conn.execute("PRAGMA table_info(leads)")}
    assert {"note", "partner_mode"} <= cols
    assert conn.execute("SELECT count(*) FROM leads").fetchone()[0] == 1  # старая заявка осталась


def test_lead_route_honeypot_is_not_stored_and_real_partner_lead_is(tmp_path) -> None:
    from fastapi.testclient import TestClient

    from app.deps import get_settings_dep
    from app.main import app
    from app.services import leads as leads_mod

    settings = _lead_settings(tmp_path)
    app.dependency_overrides[get_settings_dep] = lambda: settings
    try:
        client = TestClient(app)
        bot = client.post(
            "/api/v1/leads",
            json={"name": "Bot", "contact": "bot@example.com", "source": "partner", "consent": True, "website": "http://spam"},
        )
        assert bot.status_code == 200 and bot.json()["ok"] is True
        assert leads_mod.list_leads(settings) == []

        human = client.post(
            "/api/v1/leads",
            json={"name": "Анна", "contact": "@anna", "source": "partner", "consent": True, "partner_mode": "referral", "website": ""},
        )
        assert human.status_code == 200
        assert len(leads_mod.list_leads(settings)) == 1

        no_consent = client.post("/api/v1/leads", json={"name": "Анна", "contact": "@anna", "source": "partner"})
        assert no_consent.status_code == 422
    finally:
        app.dependency_overrides.clear()


def test_telegram_chat_ids_accept_several_recipients():
    from app.services import leads as leads_mod

    assert leads_mod._chat_ids("1") == ["1"]
    assert leads_mod._chat_ids("1, 2;3 2") == ["1", "2", "3"]
    assert leads_mod._chat_ids("") == []
    assert leads_mod._chat_ids(None) == []


def test_booking_lead_keeps_plan_and_email(tmp_path) -> None:
    from app.schemas import LeadRequest
    from app.services import leads as leads_mod

    settings = _lead_settings(tmp_path)
    body = LeadRequest(
        name="Анна", contact="@anna", plan="Pro (Месяц)", email="anna@example.com", roast_source="https://x.kz/?" + "u" * 900
    )
    asyncio.run(leads_mod.save_lead(body, settings, ip="1.1.1.1"))
    lead = leads_mod.list_leads(settings)[0]
    assert (lead["plan"], lead["email"]) == ("Pro (Месяц)", "anna@example.com")
    assert len(lead["roastSource"]) == 500
    text = leads_mod._telegram_text("id", body)
    assert "plan: Pro (Месяц)" in text and "email: anna@example.com" in text


def _request(peer: str, forwarded: str | None = None, cookie: str | None = None):
    from fastapi import Request

    headers = [(k, v.encode()) for k, v in ((b"x-forwarded-for", forwarded), (b"cookie", cookie)) if v]
    return Request({"type": "http", "headers": headers, "client": (peer, 1)})


def test_client_ip_ignores_spoofed_forwarded_for(monkeypatch) -> None:
    from app import deps
    from app.config import Settings

    # nginx в docker дописывает настоящий адрес справа, подделка остаётся слева
    assert deps.client_ip(_request("172.18.0.2", "9.9.9.9, 8.8.8.8")) == "8.8.8.8"
    assert deps.client_ip(_request("172.18.0.2", "9.9.9.9, 8.8.8.8, 10.0.0.3")) == "8.8.8.8"
    # запрос напрямую, без прокси
    assert deps.client_ip(_request("8.8.8.8", "9.9.9.9")) == "8.8.8.8"
    assert deps.client_ip(_request("127.0.0.1")) == "127.0.0.1"
    # CDN с публичным адресом
    monkeypatch.setattr(deps, "get_settings", lambda: Settings(trusted_public_proxies=1))
    assert deps.client_ip(_request("172.18.0.2", "9.9.9.9, 8.8.8.8, 1.1.1.1")) == "8.8.8.8"


@pytest.mark.parametrize("password", ["", "mimora"])
def test_public_password_disables_admin(password: str) -> None:
    from fastapi import HTTPException

    from app.config import Settings
    from app.services import auth

    settings = Settings(admin_password=password, admin_session_secret="")
    assert not auth.verify_password(settings, password)
    token = auth.create_session_token(settings)
    with pytest.raises(HTTPException):
        auth.require_admin(_request("8.8.8.8", cookie=f"{auth.COOKIE_NAME}={token}"), settings)


def test_public_session_secret_cannot_forge_cookie() -> None:
    from app.config import Settings
    from app.services import auth

    public = "change-me-to-a-long-random-string"
    forged = auth.create_session_token(Settings(admin_password="x", admin_session_secret=public))
    real = Settings(admin_password="own-strong-password", admin_session_secret=public)
    assert auth.parse_session_token(forged, real) is None
    assert auth.verify_password(real, "own-strong-password")
    assert auth.parse_session_token(auth.create_session_token(real), real)
