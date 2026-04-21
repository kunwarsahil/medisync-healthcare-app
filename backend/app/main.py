"""
MediSync Healthcare API — Application factory.

Registers routers, exception handlers, CORS, and structured logging.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.logging import setup_logging, get_logger
from app.core.exceptions import register_exception_handlers
from app.infrastructure.database import engine, Base

# Register all entities so create_all picks them up
from app.domain.entities import Account, Physician, Visit  # noqa: F401

from app.api import auth_router, physician_router, visit_router

# ── Bootstrap ────────────────────────────────────────────────────────────────

setup_logging()
log = get_logger(__name__)

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.APP_TITLE,
    description=settings.APP_DESCRIPTION,
    version=settings.APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    swagger_ui_parameters={"persistAuthorization": True},
)

# ── Middleware ────────────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Exception handlers ───────────────────────────────────────────────────────

register_exception_handlers(app)

# ── Routers ──────────────────────────────────────────────────────────────────

app.include_router(auth_router.router)
app.include_router(physician_router.router)
app.include_router(visit_router.router)


# ── Health endpoints ─────────────────────────────────────────────────────────

@app.get("/", tags=["Health"])
def root():
    return {"message": "MediSync Healthcare API", "docs": "/docs"}


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "healthy"}


log.info("MediSync API v%s ready", settings.APP_VERSION)
