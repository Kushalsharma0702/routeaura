"""Central, environment-based configuration. No secrets live in source control."""
from functools import lru_cache
from typing import Annotated, Literal

from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    environment: Literal["development", "test", "production"] = "development"
    database_url: str
    redis_url: str | None = None

    # Auth
    jwt_secret: str = Field(min_length=32)
    jwt_algorithm: Literal["HS256"] = "HS256"
    access_token_minutes: int = 15
    refresh_token_days: int = 14
    refresh_cookie_name: str = "ra_refresh"

    # HTTP
    cors_origins: Annotated[list[str], NoDecode] = ["http://localhost:8080"]
    max_request_bytes: int = 1_000_000
    rate_limit_enabled: bool = True

    # LLM (optional). With provider 'none' the itinerary generator uses its deterministic fallback.
    llm_provider: Literal["none", "anthropic"] = "none"
    llm_api_key: str | None = None
    llm_model: str = "claude-sonnet-5-5"
    llm_timeout_s: float = 30.0

    # Routing / weather providers (optional; deterministic estimates are used when unset)
    routing_provider: Literal["none", "osrm"] = "none"
    osrm_base_url: str | None = None
    weather_provider: Literal["none", "open-meteo"] = "none"
    weather_base_url: str = "https://api.open-meteo.com"
    weather_max_age_minutes: int = 180

    # Payments: only the labelled development simulator exists. Real sandbox/production providers need credentials
    # and an adapter (see docs); nothing here ever charges real money.
    payment_provider: Literal["development"] = "development"
    # In production the simulator would confirm bookings for free, so it is refused unless explicitly allowed (demos).
    allow_simulated_payments: bool = False
    booking_hold_minutes: int = 15
    booking_timezone: str = "Asia/Kolkata"      # time zone of hotel calendar dates

    # Notifications: in-app always; email via SMTP when configured (SMS needs a provider adapter)
    email_provider: Literal["none", "smtp"] = "none"
    smtp_host: str | None = None
    smtp_port: int = 587
    smtp_user: str | None = None
    smtp_password: str | None = None
    smtp_from: str = "RouteAura <no-reply@localhost>"
    smtp_starttls: bool = True
    background_jobs_enabled: bool = False        # start the in-process scheduler with the API (single-worker deployments)

    # Speech (optional). Credentials stay on the server and are never returned to clients.
    speech_provider: Literal["none", "sarvam", "azure"] = "none"
    sarvam_api_key: str | None = None
    azure_speech_key: str | None = None
    azure_speech_region: str | None = None
    speech_max_audio_bytes: int = 5_000_000

    # Spatial queries: 'auto' uses PostGIS when installed, else the portable haversine backend
    spatial_backend: Literal["auto", "postgis", "haversine"] = "auto"

    # Dev-only seed accounts (ignored unless environment == development)
    seed_admin_email: str | None = None
    seed_admin_password: str | None = None
    seed_traveler_email: str | None = None
    seed_traveler_password: str | None = None

    @field_validator("cors_origins", mode="before")
    @classmethod
    def _split_origins(cls, v: object) -> object:
        if isinstance(v, str) and not v.strip().startswith("["):
            return [o.strip() for o in v.split(",") if o.strip()]
        return v

    @model_validator(mode="after")
    def _production_guards(self) -> "Settings":
        if self.environment == "production":
            if "*" in self.cors_origins:
                raise ValueError("CORS wildcard is not allowed in production")
            if self.jwt_secret.lower().startswith(("change", "dev", "test")):
                raise ValueError("JWT_SECRET looks like a placeholder")
        return self

    @property
    def cookie_secure(self) -> bool:
        return self.environment == "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()  # type: ignore[call-arg]
