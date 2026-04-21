"""
Backward-compatibility shim — re-exports schemas with original names.

The test suite and seed script import from ``app.schemas.schemas``.
"""
from app.domain.schemas import (  # noqa: F401
    UserRole,
    AccountCreateDTO as UserCreate,
    AccountResponseDTO as UserResponse,
    AccountUpdateDTO as UserUpdate,
    TokenResponseDTO as TokenResponse,
    PhysicianCreateDTO as DoctorCreate,
    PhysicianResponseDTO as DoctorResponse,
    PhysicianUpdateDTO as DoctorUpdate,
    VisitCreateDTO as AppointmentCreate,
    VisitResponseDTO as AppointmentResponse,
    VisitRescheduleDTO as AppointmentUpdate,
    VisitStatusUpdateDTO as AppointmentStatusUpdate,
)
