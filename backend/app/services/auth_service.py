"""
Authentication service — registration, login, and token verification.
"""
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password, create_access_token
from app.core.exceptions import (
    DuplicateEntityError, ForbiddenError, AuthenticationError,
)
from app.core.logging import get_logger
from app.infrastructure.repositories import AccountRepo
from app.domain.entities import Account

log = get_logger(__name__)


class AuthService:
    """Handles user registration, credential verification, and JWT issuance."""

    def __init__(self, db: Session):
        self._repo = AccountRepo(db)

    def register(self, *, name: str, email: str, password: str, role: str) -> Account:
        """Create a new account. Admins cannot self-register."""
        if role == "ADMIN":
            raise ForbiddenError("Admin accounts cannot be created via registration")

        if self._repo.find_by_email(email):
            raise DuplicateEntityError("Email already registered")

        hashed = hash_password(password)
        account = self._repo.create(
            name=name, email=email, hashed_password=hashed, role=role,
        )
        log.info("Registered account: %s (%s)", email, role)
        return account

    def authenticate(self, email: str, password: str) -> tuple[str, Account]:
        """Verify credentials and return (jwt_token, account)."""
        account = self._repo.find_by_email(email)
        if not account or not verify_password(password, account.password):
            raise AuthenticationError("Invalid email or password")

        token = create_access_token({"sub": str(account.id), "role": account.role})
        log.info("Login successful: %s", email)
        return token, account
