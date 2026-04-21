"""
Backward-compatibility shim — re-exports from new locations.

The test suite and seed script import from ``app.utils.security``.
"""
from app.core.security import hash_password, verify_password  # noqa: F401
