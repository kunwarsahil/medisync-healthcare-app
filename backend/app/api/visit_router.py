"""
Visit (Appointment) API — booking, listing, cancellation, rescheduling, status.
URL prefix kept as /appointments for backward compatibility.
"""
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import List

from app.infrastructure.database import get_db
from app.domain.schemas import (
    VisitCreateDTO, VisitResponseDTO,
    VisitRescheduleDTO, VisitStatusUpdateDTO,
)
from app.services.visit_service import VisitService
from app.api.deps import get_current_user, RoleGuard
from app.domain.entities import Account
from app.core.logging import get_logger

log = get_logger(__name__)

router = APIRouter(prefix="/appointments", tags=["Appointments"])


@router.post("/", response_model=VisitResponseDTO, status_code=status.HTTP_201_CREATED)
def book_visit(
    payload: VisitCreateDTO,
    db: Session = Depends(get_db),
    current_user: Account = Depends(RoleGuard(["USER"])),
):
    """
    Book an appointment. **USER only.**

    The patient is automatically set to the currently logged-in user.
    """
    svc = VisitService(db)
    return svc.book(doctor_id=payload.doctor_id, slot=payload.slot, patient=current_user)


@router.get("/", response_model=List[VisitResponseDTO])
def list_visits(
    db: Session = Depends(get_db),
    current_user: Account = Depends(get_current_user),
):
    """
    List appointments based on role:

    - **ADMIN** → all appointments
    - **DOCTOR** → only their own appointments
    - **USER** → only their own booked appointments
    """
    svc = VisitService(db)
    return svc.list_for_user(current_user)


@router.delete("/{appointment_id}", status_code=status.HTTP_204_NO_CONTENT)
def cancel_visit(
    appointment_id: int,
    db: Session = Depends(get_db),
    current_user: Account = Depends(get_current_user),
):
    """
    Cancel an appointment.

    - **ADMIN** → can cancel any appointment
    - **USER** → can cancel only their own appointments
    """
    svc = VisitService(db)
    svc.cancel(appointment_id, current_user)
    return None


@router.put("/{appointment_id}", response_model=VisitResponseDTO)
def reschedule_visit(
    appointment_id: int,
    payload: VisitRescheduleDTO,
    db: Session = Depends(get_db),
    current_user: Account = Depends(get_current_user),
):
    """Reschedule an appointment slot."""
    svc = VisitService(db)
    return svc.reschedule(appointment_id, payload.slot, current_user)


@router.patch("/{appointment_id}/status", response_model=VisitResponseDTO)
def update_visit_status(
    appointment_id: int,
    payload: VisitStatusUpdateDTO,
    db: Session = Depends(get_db),
    current_user: Account = Depends(get_current_user),
):
    """Mark an appointment as COMPLETED or CANCELLED."""
    svc = VisitService(db)
    return svc.update_status(appointment_id, payload.status, current_user)
