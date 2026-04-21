"""
Authentication API — register, login, profile.
"""
from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.infrastructure.database import get_db
from app.domain.schemas import AccountCreateDTO, AccountResponseDTO, TokenResponseDTO
from app.services.auth_service import AuthService
from app.api.deps import get_current_user
from app.domain.entities import Account
from app.core.logging import get_logger

log = get_logger(__name__)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=AccountResponseDTO, status_code=status.HTTP_201_CREATED)
def register(payload: AccountCreateDTO, db: Session = Depends(get_db)):
    """Register a new USER or DOCTOR account. Admin accounts cannot be self-registered."""
    svc = AuthService(db)
    account = svc.register(
        name=payload.name, email=payload.email,
        password=payload.password, role=payload.role.value,
    )
    return account


@router.post("/login", response_model=TokenResponseDTO)
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """
    Authenticate with email + password and receive a JWT bearer token.

    In Swagger UI, enter your **email** in the "username" field.
    """
    svc = AuthService(db)
    token, account = svc.authenticate(form.username, form.password)
    return {"access_token": token, "token_type": "bearer", "user": account}


@router.get("/me", response_model=AccountResponseDTO)
def get_me(current_user: Account = Depends(get_current_user)):
    """Return the profile of the currently authenticated user."""
    return current_user
