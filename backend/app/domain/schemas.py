"""
Pydantic DTOs (Data Transfer Objects) for request validation and
response serialization.

Field names in *Response schemas match the original API contract so
that the existing frontend and test suite remain fully compatible.
"""
from pydantic import BaseModel, field_validator, model_validator
from datetime import datetime
from typing import Optional, List
from enum import Enum


# ── Enums ─────────────────────────────────────────────────────────────────────

class UserRole(str, Enum):
    ADMIN = "ADMIN"
    DOCTOR = "DOCTOR"
    USER = "USER"


class VisitStatus(str, Enum):
    SCHEDULED = "SCHEDULED"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"


# ── Account (User) DTOs ──────────────────────────────────────────────────────

class AccountCreateDTO(BaseModel):
    """Payload for user registration."""
    name: str
    email: str
    password: str
    role: UserRole = UserRole.USER

    @field_validator("name")
    @classmethod
    def _name_length(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 2:
            raise ValueError("Name must be at least 2 characters")
        return v

    @field_validator("email")
    @classmethod
    def _email_format(cls, v: str) -> str:
        v = v.strip().lower()
        if "@" not in v or "." not in v.split("@")[-1]:
            raise ValueError("Invalid email format")
        return v

    @field_validator("password")
    @classmethod
    def _password_strength(cls, v: str) -> str:
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v


class AccountResponseDTO(BaseModel):
    """Public representation of a user account."""
    id: int
    name: str
    email: str
    role: UserRole

    model_config = {"from_attributes": True}


class AccountUpdateDTO(BaseModel):
    """Partial update for admin user management."""
    name: Optional[str] = None
    email: Optional[str] = None
    role: Optional[UserRole] = None


# ── Auth DTOs ─────────────────────────────────────────────────────────────────

class TokenResponseDTO(BaseModel):
    """Returned on successful login."""
    access_token: str
    token_type: str = "bearer"
    user: AccountResponseDTO


# ── Physician (Doctor) DTOs ───────────────────────────────────────────────────

class PhysicianCreateDTO(BaseModel):
    """Payload for adding a new physician profile."""
    name: str
    specialization: str
    start_hour: int
    end_hour: int
    user_id: Optional[int] = None

    @field_validator("name")
    @classmethod
    def _name_length(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 3:
            raise ValueError("Doctor name must be at least 3 characters")
        return v

    @field_validator("specialization")
    @classmethod
    def _spec_required(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Specialization is required")
        return v.strip()

    @field_validator("start_hour")
    @classmethod
    def _start_range(cls, v: int) -> int:
        if not (0 <= v <= 23):
            raise ValueError("start_hour must be between 0 and 23")
        return v

    @field_validator("end_hour")
    @classmethod
    def _end_range(cls, v: int) -> int:
        if not (0 <= v <= 23):
            raise ValueError("end_hour must be between 0 and 23")
        return v

    @field_validator("end_hour")
    @classmethod
    def _end_after_start(cls, v: int, info) -> int:
        if "start_hour" in info.data and v <= info.data["start_hour"]:
            raise ValueError("end_hour must be greater than start_hour")
        return v


class PhysicianResponseDTO(BaseModel):
    """Public representation of a physician."""
    id: int
    name: str
    specialization: str
    start_hour: int
    end_hour: int
    user_id: Optional[int] = None
    user: Optional[AccountResponseDTO] = None

    model_config = {"from_attributes": True}


class PhysicianUpdateDTO(BaseModel):
    """Partial update for physician profiles."""
    name: Optional[str] = None
    specialization: Optional[str] = None
    start_hour: Optional[int] = None
    end_hour: Optional[int] = None


# ── Visit (Appointment) DTOs ─────────────────────────────────────────────────

class VisitCreateDTO(BaseModel):
    """Payload for booking a visit — patient_id is auto-set from JWT."""
    doctor_id: int
    slot: datetime


class VisitRescheduleDTO(BaseModel):
    """Payload for rescheduling a visit slot."""
    slot: datetime


class VisitStatusUpdateDTO(BaseModel):
    """Payload for marking a visit as COMPLETED or CANCELLED."""
    status: str


class VisitResponseDTO(BaseModel):
    """Public representation of a visit/appointment."""
    id: int
    doctor_id: int
    patient_id: int
    slot: datetime
    status: str
    doctor: Optional[PhysicianResponseDTO] = None
    patient: Optional[AccountResponseDTO] = None

    model_config = {"from_attributes": True}
