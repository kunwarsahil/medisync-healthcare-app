"""
Physician service — CRUD and slot management.
"""
from typing import List, Optional
from datetime import datetime

from sqlalchemy.orm import Session

from app.core.exceptions import EntityNotFoundError
from app.core.logging import get_logger
from app.infrastructure.repositories import PhysicianRepo, VisitRepo
from app.domain.entities import Physician

log = get_logger(__name__)


class PhysicianService:
    """Business logic for physician management."""

    def __init__(self, db: Session):
        self._repo = PhysicianRepo(db)
        self._visit_repo = VisitRepo(db)

    def create(self, *, name: str, specialization: str,
               start_hour: int, end_hour: int,
               user_id: Optional[int] = None) -> Physician:
        """Add a new physician profile. ADMIN only (enforced at router level)."""
        physician = self._repo.create(
            name=name, specialization=specialization,
            start_hour=start_hour, end_hour=end_hour, user_id=user_id,
        )
        return physician

    def list_all(self) -> List[Physician]:
        """Return every physician record."""
        return self._repo.find_all()

    def get_by_id(self, physician_id: int) -> Physician:
        """Fetch a single physician or raise 404."""
        physician = self._repo.find_by_id(physician_id)
        if not physician:
            raise EntityNotFoundError("Doctor")
        return physician

    def remove(self, physician_id: int) -> None:
        """Delete a physician (cascades to their visits). ADMIN only."""
        physician = self._repo.find_by_id(physician_id)
        if not physician:
            raise EntityNotFoundError("Doctor")
        self._repo.delete(physician)

    def booked_slots(self, physician_id: int) -> List[datetime]:
        """Return all non-cancelled future slots for a physician."""
        physician = self._repo.find_by_id(physician_id)
        if not physician:
            raise EntityNotFoundError("Doctor")
        return self._visit_repo.find_booked_slots(physician_id)
