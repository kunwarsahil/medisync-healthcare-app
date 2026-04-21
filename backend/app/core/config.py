"""
Centralized application settings — loaded from environment variables.
"""
import os


class Settings:
    """Application-wide configuration, read from env vars with sane defaults."""

    APP_TITLE: str = "MediSync Healthcare API"
    APP_DESCRIPTION: str = (
        "Modern healthcare appointment management platform with JWT authentication "
        "and role-based access control."
    )
    APP_VERSION: str = "3.0.0"

    # Database
    db_url = os.getenv("DATABASE_URL", "sqlite:///./healthcare.db")
    if db_url.startswith("postgres://"):
        db_url = db_url.replace("postgres://", "postgresql://", 1)
    DATABASE_URL: str = db_url

    # JWT
    JWT_SECRET: str = os.getenv("JWT_SECRET_KEY", "medisync-dev-secret-change-in-production")
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = int(os.getenv("JWT_EXPIRE_MINUTES", "30"))

    # CORS
    CORS_ORIGINS: list = ["*"]


settings = Settings()
