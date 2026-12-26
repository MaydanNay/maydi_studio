"""Environment configuration via Pydantic Settings."""

from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

_ENV_FILE = Path(__file__).resolve().parent.parent / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(_ENV_FILE),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # App
    app_name: str = "AI Offer Roaster"
    app_env: str = "development"
    debug: bool = False
    api_prefix: str = "/api/v1"

    # CORS - comma-separated origins, or "*" for all
    cors_origins: str = (
        "http://localhost:5173,http://localhost:5174,http://localhost:5175,"
        "http://127.0.0.1:5173,http://127.0.0.1:5174,http://127.0.0.1:5175,"
        "http://localhost:3000"
    )

    # LLM via OpenRouter (OpenAI-compatible). Key = OpenRouter API key.
    openai_api_key: str = ""
    openai_base_url: str = "https://openrouter.ai/api/v1"
    openai_model: str = "anthropic/claude-haiku-5.5"
    openai_model_wow: str = "anthropic/claude-sonnet-5.5"
    openai_timeout_seconds: float = 60.0
    max_completion_tokens: int = 2500
    temperature: float = 0.4
    # OpenRouter ranking headers (optional but recommended)
    openrouter_http_referer: str = "https://mimora.io"
    openrouter_app_title: str = "mimora roast"

    # Jina Reader
    jina_reader_base_url: str = "https://r.jina.ai"
    jina_api_key: str = ""
    scrape_timeout_seconds: float = 30.0
    scrape_max_chars: int = 12000

    # Roast behaviour
    roast_objection_count: int = 3
    roast_json_retries: int = 2
    two_pass_enabled: bool = True

    # Rate limiting (per client IP, in-memory)
    rate_limit_enabled: bool = True
    rate_limit_requests: int = 8
    rate_limit_window_seconds: int = 3600
    rate_limit_wow_requests: int = 3
    # Сколько своих прокси с ПУБЛИЧНЫМ адресом стоит перед приложением (CDN и т.п.).
    # Прокси с внутренним адресом (nginx, docker) пропускаются сами, их считать не нужно.
    trusted_public_proxies: int = 0

    # Lead capture (legacy jsonl kept for one-time import)
    leads_file: str = "data/leads.jsonl"
    telegram_bot_token: str = ""
    telegram_chat_id: str = ""

    # Admin + SQLite
    # Пусто или публичное значение из репозитория = вход в админку выключен (см. services/auth.py)
    admin_password: str = ""
    admin_session_secret: str = ""
    admin_session_days: int = 14
    # Set true only behind HTTPS (mimora.io). Keep false for local docker http://localhost:8080
    secure_cookies: bool = False
    database_path: str = "data/mimora.db"
    uploads_dir: str = "data/uploads"

    @property
    def cors_origin_list(self) -> list[str]:
        if self.cors_origins.strip() == "*":
            return ["*"]
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
