"""
Physician (Doctor) API — CRUD and slot queries.
URL prefix kept as /doctors for backward compatibility.
"""
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.infrastructure.database import get_db
from app.domain.schemas import PhysicianCreateDTO, PhysicianResponseDTO
from app.services.physician_service import PhysicianService
from app.api.deps import get_current_user, RoleGuard
from app.domain.entities import Account
from app.core.logging import get_logger

log = get_logger(__name__)

router = APIRouter(prefix="/doctors", tags=["Doctors"])


@router.post("/", response_model=PhysicianResponseDTO, status_code=status.HTTP_201_CREATED)
def create_physician(
    payload: PhysicianCreateDTO,
    db: Session = Depends(get_db),
    current_user: Account = Depends(RoleGuard(["ADMIN"])),
):
    """Create a new doctor profile. **ADMIN only.**"""
    svc = PhysicianService(db)
    return svc.create(
        name=payload.name, specialization=payload.specialization,
        start_hour=payload.start_hour, end_hour=payload.end_hour,
        user_id=payload.user_id,
    )


@router.get("/", response_model=List[PhysicianResponseDTO])
def list_physicians(
    db: Session = Depends(get_db),
    current_user: Account = Depends(get_current_user),
):
    """List all doctors. **All authenticated users.**"""
    svc = PhysicianService(db)
    return svc.list_all()


@router.get("/{doctor_id}", response_model=PhysicianResponseDTO)
def get_physician(
    doctor_id: int,
    db: Session = Depends(get_db),
    current_user: Account = Depends(get_current_user),
):
    """Get a specific doctor by ID. **All authenticated users.**"""
    svc = PhysicianService(db)
    return svc.get_by_id(doctor_id)


@router.delete("/{doctor_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_physician(
    doctor_id: int,
    db: Session = Depends(get_db),
    current_user: Account = Depends(RoleGuard(["ADMIN"])),
):
    """Delete a doctor profile. **ADMIN only.** Cascades to their appointments."""
    svc = PhysicianService(db)
    svc.remove(doctor_id)
    return None


@router.get("/{doctor_id}/slots", response_model=List[datetime])
def get_booked_slots(
    doctor_id: int,
    db: Session = Depends(get_db),
    current_user: Account = Depends(get_current_user),
):
    """Get all booked future time slots for a specific doctor. **All authenticated users.**"""
    svc = PhysicianService(db)
    return svc.booked_slots(doctor_id)
