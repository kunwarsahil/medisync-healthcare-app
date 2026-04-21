"""
Backward-compatibility shim — re-exports from new locations.

The test suite imports from ``app.utils.auth``.
"""
from app.core.security import create_access_token  # noqa: F401
from app.api.deps import get_current_user, RoleGuard as RoleChecker  # noqa: F401
