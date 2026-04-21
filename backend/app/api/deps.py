"""
Shared FastAPI dependencies — authentication and role checking.
"""
from typing import List

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError
from sqlalchemy.orm import Session

from app.infrastructure.database import get_db
from app.core.security import decode_access_token
from app.domain.entities import Account
from app.core.logging import get_logger

log = get_logger(__name__)

# Tells Swagger UI where the OAuth2 form lives
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> Account:
    """Decode the JWT bearer token and return the corresponding Account."""
    credentials_exc = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired token",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = decode_access_token(token)
        user_id = payload.get("sub")
        if user_id is None:
            raise credentials_exc
    except JWTError:
        raise credentials_exc

    account = db.query(Account).filter(Account.id == int(user_id)).first()
    if account is None:
        raise credentials_exc
    return account


class RoleGuard:
    """
    Dependency that verifies the current user has one of the allowed roles.

    Usage:
        current_user: Account = Depends(RoleGuard(["ADMIN"]))
        current_user: Account = Depends(RoleGuard(["ADMIN", "DOCTOR"]))
    """

    def __init__(self, allowed_roles: List[str]):
        self.allowed_roles = allowed_roles

    def __call__(self, current_user: Account = Depends(get_current_user)) -> Account:
        if current_user.role not in self.allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to perform this action",
            )
        return current_user
