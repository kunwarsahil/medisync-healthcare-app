"""
Backward-compatibility shim — re-exports from new locations.

The test suite imports from ``app.database.database``, so we
re-export everything from ``app.infrastructure.database``.
"""
from app.infrastructure.database import engine, SessionLocal, Base, get_db  # noqa: F401
