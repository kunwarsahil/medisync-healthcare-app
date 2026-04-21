"""
Visit (appointment) service — booking, cancellation, rescheduling, status updates.
"""
from typing import List
from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.core.exceptions import (
    EntityNotFoundError, DuplicateEntityError,
    ForbiddenError, InvalidSlotError,
)
from app.core.logging import get_logger
from app.infrastructure.repositories import VisitRepo, PhysicianRepo
from app.domain.entities import Account, Visit

log = get_logger(__name__)


class VisitService:
    """Business logic for appointment / visit management."""

    def __init__(self, db: Session):
        self._repo = VisitRepo(db)
        self._physician_repo = PhysicianRepo(db)

    # ── Booking ──────────────────────────────────────────────────────────

    def book(self, *, doctor_id: int, slot: datetime, patient: Account) -> Visit:
        """Book a new visit. Validates working hours and prevents double-booking."""
        physician = self._physician_repo.find_by_id(doctor_id)
        if not physician:
            raise EntityNotFoundError("Doctor")

        # Enforce working hours
        if not (physician.start_hour <= slot.hour < physician.end_hour):
            raise InvalidSlotError(
                f"Slot must be within doctor's working hours "
                f"({physician.start_hour}:00 - {physician.end_hour}:00)"
            )

        # Prevent double booking
        if self._repo.find_conflict(doctor_id, slot):
            raise DuplicateEntityError(
                "This time slot is already booked for the selected doctor"
            )

        visit = self._repo.create(
            doctor_id=doctor_id, patient_id=patient.id, slot=slot,
        )
        return visit

    # ── Listing ──────────────────────────────────────────────────────────

    def list_for_user(self, current_user: Account) -> List[Visit]:
        """Return visits filtered by the user's role."""
        if current_user.role == "ADMIN":
            return self._repo.find_all()

        if current_user.role == "DOCTOR":
            physician = self._physician_repo.find_by_user_id(current_user.id)
            if not physician:
                return []
            return self._repo.find_by_physician(physician.id)

        # USER → own visits
        return self._repo.find_by_patient(current_user.id)

    # ── Cancellation ─────────────────────────────────────────────────────

    def cancel(self, visit_id: int, current_user: Account) -> None:
        """Cancel (delete) a visit. ADMIN can cancel any; USER their own only."""
        visit = self._repo.find_by_id(visit_id)
        if not visit:
            raise EntityNotFoundError("Appointment")

        if current_user.role == "ADMIN":
            pass  # Admin can cancel anything
        elif current_user.role == "USER" and visit.patient_id == current_user.id:
            pass  # Owner can cancel their own
        else:
            raise ForbiddenError("You can only cancel your own appointments")

        self._repo.delete(visit)

    # ── Rescheduling ─────────────────────────────────────────────────────

    def reschedule(self, visit_id: int, new_slot: datetime,
                   current_user: Account) -> Visit:
        """Reschedule a visit to a new slot with full validation."""
        visit = self._repo.find_by_id(visit_id)
        if not visit:
            raise EntityNotFoundError("Appointment")

        # Authorization
        if current_user.role == "USER" and visit.patient_id != current_user.id:
            raise ForbiddenError("You can only reschedule your own appointments")

        now = datetime.now()

        # 1-hour rule
        if visit.slot - now <= timedelta(hours=1):
            raise InvalidSlotError(
                "Cannot reschedule within 1 hour of appointment"
            )

        # Past date check
        if new_slot < now:
            raise InvalidSlotError("Cannot reschedule to a past timestamp")

        # Fetch physician for working-hour validation
        physician = self._physician_repo.find_by_id(visit.doctor_id)
        if not physician:
            raise EntityNotFoundError("Doctor no longer exists")

        if not (physician.start_hour <= new_slot.hour < physician.end_hour):
            raise InvalidSlotError(
                f"Slot must be within doctor's working hours "
                f"({physician.start_hour}:00 - {physician.end_hour}:00)"
            )

        # Double-booking check (exclude current visit)
        if self._repo.find_conflict(visit.doctor_id, new_slot, exclude_id=visit_id):
            raise DuplicateEntityError(
                "This time slot is already booked for the selected doctor"
            )

        visit.slot = new_slot
        return self._repo.save(visit)

    # ── Status update ────────────────────────────────────────────────────

    def update_status(self, visit_id: int, new_status: str,
                      current_user: Account) -> Visit:
        """Mark a visit as SCHEDULED / COMPLETED / CANCELLED."""
        visit = self._repo.find_by_id(visit_id)
        if not visit:
            raise EntityNotFoundError("Appointment")

        if current_user.role == "USER" and visit.patient_id != current_user.id:
            raise ForbiddenError("You can only modify your own appointments")

        status_val = new_status.upper()
        if status_val not in ("SCHEDULED", "COMPLETED", "CANCELLED"):
            raise InvalidSlotError("Invalid status")

        if status_val == "COMPLETED" and datetime.now() < visit.slot:
            raise InvalidSlotError(
                "Cannot complete appointment before scheduled time"
            )

        visit.status = status_val
        return self._repo.save(visit)
