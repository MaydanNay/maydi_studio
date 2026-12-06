"""API routes for the AI Offer Roaster + studio admin."""

from __future__ import annotations

import logging
import time
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, Request, Response, UploadFile, status
from fastapi.responses import FileResponse

from app.config import Settings
from app.db import uploads_dir
from app.deps import (
    client_ip,
    get_rate_limiter,
    get_roaster_service,
    get_settings_dep,
    get_wow_rate_limiter,
)
from app.schemas import (
    AdminLoginRequest,
    AdminMeResponse,
    HealthResponse,
    LeadListResponse,
    LeadRequest,
    LeadResponse,
    MediaUploadResponse,
    ProjectListResponse,
    ProjectMoveRequest,
    ProjectResponse,
    ProjectUpsertRequest,
    RoastRequest,
    RoastResponse,
)
from app.seed import SEED_PROJECTS
from app.services.auth import (
    clear_session_cookie,
    create_session_token,
    require_admin,
    set_session_cookie,
    verify_password,
)
from app.services.leads import LeadStoreError, list_leads, save_lead
from app.services.media import save_upload
from app.services import projects as projects_service
from app.services.rate_limit import RateLimitExceeded, SlidingWindowRateLimiter
from app.services.roaster import RoastError, RoastUpstreamError, RoasterService

logger = logging.getLogger(__name__)

router = APIRouter()


def _unprocessable_status() -> int:
    return getattr(
        status,
        "HTTP_422_UNPROCESSABLE_CONTENT",
        status.HTTP_422_UNPROCESSABLE_ENTITY,
    )


def _as_project_response(data: dict) -> ProjectResponse:
    return ProjectResponse.model_validate(data)


@router.get("/health", response_model=HealthResponse, tags=["health"])
async def health(settings: Settings = Depends(get_settings_dep)) -> HealthResponse:
    return HealthResponse(
        status="ok",
        service="ai-offer-roaster",
        openai_configured=bool(settings.openai_api_key),
    )


@router.post(
    "/tools/roast",
    response_model=RoastResponse,
    tags=["roast"],
    summary="Roast a landing page URL or offer copy",
)
async def roast_offer(
    body: RoastRequest,
    request: Request,
    response: Response,
    settings: Settings = Depends(get_settings_dep),
    limiter: SlidingWindowRateLimiter = Depends(get_rate_limiter),
    wow_limiter: SlidingWindowRateLimiter = Depends(get_wow_rate_limiter),
    service: RoasterService = Depends(get_roaster_service),
) -> RoastResponse:
    if not settings.openai_api_key.strip():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="OpenAI API key is not configured",
        )

    started = time.perf_counter()
    ip = client_ip(request)

    if settings.rate_limit_enabled:
        try:
            if body.mode == "wow":
                wow_limiter.check(ip)
            else:
                limiter.check(ip)
        except RateLimitExceeded as exc:
            response.headers["Retry-After"] = str(exc.retry_after)
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=(
                    f"rate_limited: слишком много запросов. "
                    f"Повторите через {exc.retry_after}с"
                ),
                headers={"Retry-After": str(exc.retry_after)},
            ) from exc

    try:
        result = await service.roast(
            body.input,
            icp=body.icp,
            mode=body.mode,
            image=body.image,
        )
        elapsed_ms = int((time.perf_counter() - started) * 1000)
        response.headers["X-Process-Time-Ms"] = str(elapsed_ms)
        response.headers["X-Roast-Mode"] = result.mode
        if result.engine:
            response.headers["X-Roast-Engine"] = result.engine
        logger.info(
            "roast ok ip=%s mode=%s engine=%s source=%s objections=%s ms=%s",
            ip,
            result.mode,
            result.engine,
            result.source[:80],
            len(result.objections),
            elapsed_ms,
        )
        return result
    except RoastError as exc:
        elapsed_ms = int((time.perf_counter() - started) * 1000)
        response.headers["X-Process-Time-Ms"] = str(elapsed_ms)
        logger.warning("Roast failed (client) ip=%s ms=%s: %s", ip, elapsed_ms, exc)
        raise HTTPException(
            status_code=_unprocessable_status(),
            detail=str(exc),
        ) from exc
    except RoastUpstreamError as exc:
        elapsed_ms = int((time.perf_counter() - started) * 1000)
        response.headers["X-Process-Time-Ms"] = str(elapsed_ms)
        logger.warning(
            "Roast failed (upstream %s) ip=%s ms=%s: %s",
            exc.status_code,
            ip,
            elapsed_ms,
            exc,
        )
        raise HTTPException(
            status_code=exc.status_code,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        logger.exception("Unexpected roast failure ip=%s", ip)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal roast engine error",
        ) from exc


@router.post(
    "/leads",
    response_model=LeadResponse,
    tags=["leads"],
    summary="Capture a lead (after roast or booking CTA)",
)
async def create_lead(
    body: LeadRequest,
    request: Request,
    response: Response,
    settings: Settings = Depends(get_settings_dep),
    limiter: SlidingWindowRateLimiter = Depends(get_rate_limiter),
) -> LeadResponse:
    ip = client_ip(request)
    if settings.rate_limit_enabled:
        try:
            limiter.check(f"lead:{ip}")
        except RateLimitExceeded as exc:
            response.headers["Retry-After"] = str(exc.retry_after)
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"rate_limited: повторите через {exc.retry_after}с",
                headers={"Retry-After": str(exc.retry_after)},
            ) from exc

    # Ловушка для ботов: поле «website» человек не видит. Отвечаем «ok», но ничего не сохраняем и не шлём.
    if body.website and body.website.strip():
        logger.info("lead honeypot hit ip=%s", ip)
        return LeadResponse(ok=True, id="0" * 12, telegram_notified=False)

    try:
        saved = await save_lead(body, settings, ip=ip)
        return LeadResponse(
            ok=True,
            id=saved["id"],
            telegram_notified=bool(saved.get("telegram_notified")),
        )
    except LeadStoreError as exc:
        logger.exception("Lead store failed")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        ) from exc


# ─── Public projects ──────────────────────────────────────────────────────────


@router.get("/projects", response_model=ProjectListResponse, tags=["projects"])
async def public_list_projects(
    settings: Settings = Depends(get_settings_dep),
) -> ProjectListResponse:
    items = projects_service.list_projects(settings)
    return ProjectListResponse(projects=[_as_project_response(p) for p in items])


@router.get("/projects/{slug}", response_model=ProjectResponse, tags=["projects"])
async def public_get_project(
    slug: str,
    settings: Settings = Depends(get_settings_dep),
) -> ProjectResponse:
    project = projects_service.get_project(settings, slug)
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    return _as_project_response(project)


@router.get("/media/{filename}", tags=["media"])
async def get_media(
    filename: str,
    settings: Settings = Depends(get_settings_dep),
) -> FileResponse:
    safe = Path(filename).name
    if safe != filename or ".." in filename:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid filename")
    path = uploads_dir(settings) / safe
    if not path.is_file():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    return FileResponse(path)


# ─── Admin auth ───────────────────────────────────────────────────────────────


@router.post("/admin/login", response_model=AdminMeResponse, tags=["admin"])
async def admin_login(
    body: AdminLoginRequest,
    request: Request,
    response: Response,
    settings: Settings = Depends(get_settings_dep),
    limiter: SlidingWindowRateLimiter = Depends(get_rate_limiter),
) -> AdminMeResponse:
    ip = client_ip(request)
    if settings.rate_limit_enabled:
        try:
            limiter.check(f"admin-login:{ip}")
        except RateLimitExceeded as exc:
            response.headers["Retry-After"] = str(exc.retry_after)
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"rate_limited: повторите через {exc.retry_after}с",
                headers={"Retry-After": str(exc.retry_after)},
            ) from exc

    if not verify_password(settings, body.password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Неверный пароль")
    token = create_session_token(settings)
    set_session_cookie(response, settings, token)
    return AdminMeResponse()


@router.post("/admin/logout", response_model=AdminMeResponse, tags=["admin"])
async def admin_logout(
    response: Response,
    settings: Settings = Depends(get_settings_dep),
) -> AdminMeResponse:
    clear_session_cookie(response, settings)
    return AdminMeResponse(authenticated=False)


@router.get("/admin/me", response_model=AdminMeResponse, tags=["admin"])
async def admin_me(
    request: Request,
    settings: Settings = Depends(get_settings_dep),
) -> AdminMeResponse:
    require_admin(request, settings)
    return AdminMeResponse()


# ─── Admin projects / leads / uploads ─────────────────────────────────────────


@router.get("/admin/projects", response_model=ProjectListResponse, tags=["admin"])
async def admin_list_projects(
    request: Request,
    settings: Settings = Depends(get_settings_dep),
) -> ProjectListResponse:
    require_admin(request, settings)
    items = projects_service.list_projects(settings)
    return ProjectListResponse(projects=[_as_project_response(p) for p in items])


@router.put("/admin/projects", response_model=ProjectResponse, tags=["admin"])
async def admin_upsert_project(
    body: ProjectUpsertRequest,
    request: Request,
    settings: Settings = Depends(get_settings_dep),
) -> ProjectResponse:
    require_admin(request, settings)
    try:
        saved = projects_service.upsert_project(
            settings,
            body.model_dump(),
            previous_slug=body.previousSlug,
        )
    except ValueError as exc:
        raise HTTPException(status_code=_unprocessable_status(), detail=str(exc)) from exc
    return _as_project_response(saved)


@router.delete("/admin/projects/{slug}", tags=["admin"])
async def admin_delete_project(
    slug: str,
    request: Request,
    settings: Settings = Depends(get_settings_dep),
) -> dict[str, bool]:
    require_admin(request, settings)
    ok = projects_service.delete_project(settings, slug)
    if not ok:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    return {"ok": True}


@router.post("/admin/projects/{slug}/move", response_model=ProjectListResponse, tags=["admin"])
async def admin_move_project(
    slug: str,
    body: ProjectMoveRequest,
    request: Request,
    settings: Settings = Depends(get_settings_dep),
) -> ProjectListResponse:
    require_admin(request, settings)
    try:
        items = projects_service.move_project(settings, slug, body.direction)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
    return ProjectListResponse(projects=[_as_project_response(p) for p in items])


@router.post("/admin/projects/reset-seed", response_model=ProjectListResponse, tags=["admin"])
async def admin_reset_seed(
    request: Request,
    settings: Settings = Depends(get_settings_dep),
) -> ProjectListResponse:
    require_admin(request, settings)
    items = projects_service.reset_to_seed(settings, SEED_PROJECTS)
    return ProjectListResponse(projects=[_as_project_response(p) for p in items])


@router.post("/admin/upload", response_model=MediaUploadResponse, tags=["admin"])
async def admin_upload(
    request: Request,
    settings: Settings = Depends(get_settings_dep),
    file: UploadFile = File(...),
) -> MediaUploadResponse:
    require_admin(request, settings)
    url = await save_upload(file, settings, settings.api_prefix)
    return MediaUploadResponse(url=url)


@router.get("/admin/leads", response_model=LeadListResponse, tags=["admin"])
async def admin_list_leads(
    request: Request,
    settings: Settings = Depends(get_settings_dep),
) -> LeadListResponse:
    require_admin(request, settings)
    return LeadListResponse(leads=list_leads(settings))
