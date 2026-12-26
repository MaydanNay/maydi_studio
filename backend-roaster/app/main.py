"""FastAPI application entrypoint - AI Offer Roaster microservice."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import __version__
from app.api.routes import router
from app.config import get_settings
from app.db import init_db
from app.seed import import_leads_jsonl_if_needed, seed_projects_if_empty
from app.services.auth import admin_enabled

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)

logger = logging.getLogger(__name__)

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db(settings)
    if not admin_enabled(settings):
        logger.warning("Admin login is disabled: set your own ADMIN_PASSWORD in .env")
    seed_projects_if_empty(settings)
    import_leads_jsonl_if_needed(settings)
    yield


app = FastAPI(
    title=settings.app_name,
    version=__version__,
    description=(
        "Standalone B2B landing-page critique engine. "
        "POST a URL or offer copy; receive ranked conversion objections."
    ),
    lifespan=lifespan,
)

_origins = settings.cors_origin_list
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    # Browsers reject credentials with wildcard origins
    allow_credentials=_origins != ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix=settings.api_prefix)


@app.get("/", include_in_schema=False)
async def root() -> dict[str, str]:
    return {
        "service": "ai-offer-roaster",
        "version": __version__,
        "docs": "/docs",
        "health": f"{settings.api_prefix}/health",
        "roast": f"{settings.api_prefix}/tools/roast",
        "projects": f"{settings.api_prefix}/projects",
        "admin": f"{settings.api_prefix}/admin/me",
    }
