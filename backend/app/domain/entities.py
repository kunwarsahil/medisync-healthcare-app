"""
SQLAlchemy domain entities for MediSync.

Table names are kept identical to the original schema so that existing
Alembic migrations and the test suite remain compatible.
"""
from datetime import datetime

from sqlalchemy import (
    Column, Integer, String, DateTime, ForeignKey, Index, func,
)
from sqlalchemy.orm import relationship

from app.infrastructure.database import Base


class Account(Base):
    """A registered user — can be ADMIN, DOCTOR, or USER (patient)."""

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    password = Column(String, nullable=False)
    role = Column(String, nullable=False, default="USER")
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    # One-to-one: DOCTOR → physician profile
    physician_profile = relationship(
        "Physician", back_populates="account", uselist=False, cascade="all, delete",
    )
    # One-to-many: USER → booked visits
    visits = relationship(
        "Visit", back_populates="patient", cascade="all, delete",
    )

    def __repr__(self):
        return f"<Account id={self.id} email={self.email} role={self.role}>"


class Physician(Base):
    """A physician profile linked to a DOCTOR-role account."""

    __tablename__ = "doctors"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    specialization = Column(String, nullable=False, index=True)
    start_hour = Column(Integer, nullable=False)
    end_hour = Column(Integer, nullable=False)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=True,
    )
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    # Relationships
    account = relationship("Account", back_populates="physician_profile")
    visits = relationship("Visit", back_populates="physician", cascade="all, delete")

    def __repr__(self):
        return f"<Physician id={self.id} name={self.name}>"


class Visit(Base):
    """An appointment (visit) linking a patient to a physician at a specific slot."""

    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)
    doctor_id = Column(
        Integer,
        ForeignKey("doctors.id", ondelete="CASCADE"),
        nullable=False,
    )
    patient_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    slot = Column(DateTime, nullable=False)
    status = Column(String, nullable=False, default="SCHEDULED")
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    # Composite index for fast double-booking checks
    __table_args__ = (
        Index("ix_visit_doctor_slot", "doctor_id", "slot"),
    )

    # Relationships
    physician = relationship("Physician", back_populates="visits")
    patient = relationship("Account", back_populates="visits")

    def __repr__(self):
        return f"<Visit id={self.id} doctor={self.doctor_id} patient={self.patient_id}>"
