"""
Custom exception hierarchy and FastAPI exception handlers.

Services raise domain-specific exceptions; the global handlers
translate them into proper HTTP responses.
"""
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.core.logging import get_logger

log = get_logger(__name__)


# ── Domain exceptions ────────────────────────────────────────────────────────

class AppError(Exception):
    """Base for all application errors."""
    def __init__(self, detail: str = "An unexpected error occurred"):
        self.detail = detail
        super().__init__(detail)


class EntityNotFoundError(AppError):
    """Raised when a requested record does not exist."""
    def __init__(self, entity: str = "Resource", identifier=None):
        detail = f"{entity} not found" if identifier is None else f"{entity} ({identifier}) not found"
        super().__init__(detail)


class DuplicateEntityError(AppError):
    """Raised when a unique constraint would be violated."""
    def __init__(self, detail: str = "Resource already exists"):
        super().__init__(detail)


class ForbiddenError(AppError):
    """Raised when the user lacks permission for the action."""
    def __init__(self, detail: str = "You do not have permission to perform this action"):
        super().__init__(detail)


class InvalidSlotError(AppError):
    """Raised for booking/scheduling rule violations."""
    def __init__(self, detail: str = "Invalid appointment slot"):
        super().__init__(detail)


class AuthenticationError(AppError):
    """Raised for login / token failures."""
    def __init__(self, detail: str = "Invalid or expired token"):
        super().__init__(detail)


# ── FastAPI exception handlers ───────────────────────────────────────────────

_STATUS_MAP = {
    EntityNotFoundError: 404,
    DuplicateEntityError: 409,
    ForbiddenError: 403,
    InvalidSlotError: 400,
    AuthenticationError: 401,
}


def register_exception_handlers(app: FastAPI) -> None:
    """Attach global exception handlers to the FastAPI application."""

    @app.exception_handler(AppError)
    async def _handle_app_error(request: Request, exc: AppError):
        status = _STATUS_MAP.get(type(exc), 500)  # type: ignore[arg-type]
        log.warning("AppError [%s] %s — %s %s", status, exc.detail, request.method, request.url.path)
        headers = {"WWW-Authenticate": "Bearer"} if isinstance(exc, AuthenticationError) else None
        return JSONResponse(status_code=status, content={"detail": exc.detail}, headers=headers)
