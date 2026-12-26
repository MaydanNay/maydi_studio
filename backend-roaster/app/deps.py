"""Shared FastAPI dependencies."""

from __future__ import annotations

import ipaddress
from functools import lru_cache

from fastapi import Request

from app.config import Settings, get_settings
from app.services.rate_limit import SlidingWindowRateLimiter
from app.services.roaster import RoasterService


@lru_cache
def get_rate_limiter() -> SlidingWindowRateLimiter:
    settings = get_settings()
    return SlidingWindowRateLimiter(
        max_requests=settings.rate_limit_requests,
        window_seconds=settings.rate_limit_window_seconds,
    )


@lru_cache
def get_wow_rate_limiter() -> SlidingWindowRateLimiter:
    settings = get_settings()
    return SlidingWindowRateLimiter(
        max_requests=settings.rate_limit_wow_requests,
        window_seconds=settings.rate_limit_window_seconds,
    )


@lru_cache
def get_roaster_service() -> RoasterService:
    return RoasterService(get_settings())


def _is_internal(host: str) -> bool:
    try:
        return not ipaddress.ip_address(host).is_global
    except ValueError:
        return False


def client_ip(request: Request) -> str:
    """
    IP клиента для лимитов.

    Левую часть X-Forwarded-For присылает сам клиент, верить ей нельзя: идём справа,
    пропускаем внутренние адреса (nginx, docker) и заданное число своих публичных прокси.
    """
    chain = [
        part.strip()
        for header in request.headers.getlist("x-forwarded-for")
        for part in header.split(",")
        if part.strip()
    ]
    if request.client and request.client.host:
        chain.append(request.client.host)
    if not chain:
        return "unknown"

    outside = [host for host in chain if not _is_internal(host)]
    if not outside:
        return chain[-1]
    skip = max(0, get_settings().trusted_public_proxies)
    return outside[max(0, len(outside) - 1 - skip)]


def get_settings_dep() -> Settings:
    return get_settings()
