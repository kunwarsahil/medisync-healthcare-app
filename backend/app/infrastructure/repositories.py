"""
Repository layer — encapsulates all SQLAlchemy queries.

Service classes call repositories instead of touching the ORM directly.
"""
from typing import List, Optional
from datetime import datetime

from sqlalchemy.orm import Session

from app.domain.entities import Account, Physician, Visit
from app.core.logging import get_logger

log = get_logger(__name__)


# ── Account Repository ───────────────────────────────────────────────────────

class AccountRepo:
    """Data access for Account (user) records."""

    def __init__(self, db: Session):
        self._db = db

    def find_by_id(self, account_id: int) -> Optional[Account]:
        return self._db.query(Account).filter(Account.id == account_id).first()

    def find_by_email(self, email: str) -> Optional[Account]:
        return self._db.query(Account).filter(Account.email == email).first()

    def create(self, *, name: str, email: str, hashed_password: str, role: str) -> Account:
        account = Account(name=name, email=email, password=hashed_password, role=role)
        self._db.add(account)
        self._db.commit()
        self._db.refresh(account)
        log.info("Created account id=%s email=%s role=%s", account.id, account.email, account.role)
        return account


# ── Physician Repository ─────────────────────────────────────────────────────

class PhysicianRepo:
    """Data access for Physician records."""

    def __init__(self, db: Session):
        self._db = db

    def find_all(self) -> List[Physician]:
        return self._db.query(Physician).all()

    def find_by_id(self, physician_id: int) -> Optional[Physician]:
        return self._db.query(Physician).filter(Physician.id == physician_id).first()

    def find_by_user_id(self, user_id: int) -> Optional[Physician]:
        return self._db.query(Physician).filter(Physician.user_id == user_id).first()

    def create(self, *, name: str, specialization: str,
               start_hour: int, end_hour: int, user_id: Optional[int]) -> Physician:
        physician = Physician(
            name=name, specialization=specialization,
            start_hour=start_hour, end_hour=end_hour, user_id=user_id,
        )
        self._db.add(physician)
        self._db.commit()
        self._db.refresh(physician)
        log.info("Created physician id=%s name=%s", physician.id, physician.name)
        return physician

    def delete(self, physician: Physician) -> None:
        self._db.delete(physician)
        self._db.commit()
        log.info("Deleted physician id=%s", physician.id)


# ── Visit Repository ─────────────────────────────────────────────────────────

class VisitRepo:
    """Data access for Visit (appointment) records."""

    def __init__(self, db: Session):
        self._db = db

    def find_all(self) -> List[Visit]:
        return self._db.query(Visit).all()

    def find_by_id(self, visit_id: int) -> Optional[Visit]:
        return self._db.query(Visit).filter(Visit.id == visit_id).first()

    def find_by_patient(self, patient_id: int) -> List[Visit]:
        return self._db.query(Visit).filter(Visit.patient_id == patient_id).all()

    def find_by_physician(self, physician_id: int) -> List[Visit]:
        return self._db.query(Visit).filter(Visit.doctor_id == physician_id).all()

    def find_conflict(self, doctor_id: int, slot: datetime,
                      exclude_id: Optional[int] = None) -> Optional[Visit]:
        """Check if a slot is already booked for a given physician."""
        q = self._db.query(Visit).filter(
            Visit.doctor_id == doctor_id,
            Visit.slot == slot,
        )
        if exclude_id is not None:
            q = q.filter(Visit.id != exclude_id)
        return q.first()

    def find_booked_slots(self, doctor_id: int) -> List[datetime]:
        """Return all non-cancelled booked slots for a physician."""
        visits = self._db.query(Visit).filter(
            Visit.doctor_id == doctor_id,
            Visit.status != "CANCELLED",
        ).all()
        return [v.slot for v in visits]

    def create(self, *, doctor_id: int, patient_id: int, slot: datetime) -> Visit:
        visit = Visit(doctor_id=doctor_id, patient_id=patient_id, slot=slot)
        self._db.add(visit)
        self._db.commit()
        self._db.refresh(visit)
        log.info("Created visit id=%s doctor=%s patient=%s", visit.id, doctor_id, patient_id)
        return visit

    def delete(self, visit: Visit) -> None:
        self._db.delete(visit)
        self._db.commit()
        log.info("Deleted visit id=%s", visit.id)

    def save(self, visit: Visit) -> Visit:
        """Commit changes to an existing visit and refresh."""
        self._db.commit()
        self._db.refresh(visit)
        return visit
