from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta

from app.database.database import get_db
from app.models.models import Appointment, Doctor, User
from app.schemas.schemas import AppointmentCreate, AppointmentResponse, AppointmentUpdate, AppointmentStatusUpdate
from app.utils.auth import get_current_user, RoleChecker

router = APIRouter(prefix="/appointments", tags=["Appointments"])


@router.post("/", response_model=AppointmentResponse, status_code=status.HTTP_201_CREATED)
def book_appointment(
    appt: AppointmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["USER"])),
):
    """
    Book an appointment. **USER only.**

    The patient is automatically set to the currently logged-in user.
    """
    # Check doctor exists
    doctor = db.query(Doctor).filter(Doctor.id == appt.doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    # Enforce working hours
    slot_hour = appt.slot.hour
    if not (doctor.start_hour <= slot_hour < doctor.end_hour):
        raise HTTPException(
            status_code=400,
            detail=f"Slot must be within doctor's working hours ({doctor.start_hour}:00 - {doctor.end_hour}:00)",
        )

    # Prevent double booking: same doctor + same slot
    existing = db.query(Appointment).filter(
        Appointment.doctor_id == appt.doctor_id,
        Appointment.slot == appt.slot,
    ).first()
    if existing:
        raise HTTPException(
            status_code=409,
            detail="This time slot is already booked for the selected doctor",
        )

    db_appt = Appointment(
        doctor_id=appt.doctor_id,
        patient_id=current_user.id,      # ← auto-set from JWT
        slot=appt.slot,
    )
    db.add(db_appt)
    db.commit()
    db.refresh(db_appt)
    return db_appt


@router.get("/", response_model=List[AppointmentResponse])
def list_appointments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    List appointments based on role:

    - **ADMIN** → all appointments
    - **DOCTOR** → only their own appointments
    - **USER** → only their own booked appointments
    """
    if current_user.role == "ADMIN":
        return db.query(Appointment).all()

    if current_user.role == "DOCTOR":
        doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
        if not doctor:
            return []
        return db.query(Appointment).filter(Appointment.doctor_id == doctor.id).all()

    # USER → own appointments only
    return db.query(Appointment).filter(Appointment.patient_id == current_user.id).all()


@router.delete("/{appointment_id}", status_code=status.HTTP_204_NO_CONTENT)
def cancel_appointment(
    appointment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Cancel an appointment.

    - **ADMIN** → can cancel any appointment
    - **USER** → can cancel only their own appointments
    """
    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")

    # Authorization check
    if current_user.role == "ADMIN":
        pass  # Admin can cancel anything
    elif current_user.role == "USER" and appt.patient_id == current_user.id:
        pass  # User can cancel their own
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only cancel your own appointments",
        )

    db.delete(appt)
    db.commit()
    return None


@router.put("/{appointment_id}", response_model=AppointmentResponse)
def update_appointment(
    appointment_id: int,
    appt_update: AppointmentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Reschedule an appointment slot.
    """
    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")

    # Authorization
    if current_user.role == "USER" and appt.patient_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only reschedule your own appointments")

    now = datetime.now()
    
    # 1-hour rule constraints
    if appt.slot - now <= timedelta(hours=1):
        raise HTTPException(status_code=400, detail="Cannot reschedule within 1 hour of appointment")

    # Past date validation
    if appt_update.slot < now:
        raise HTTPException(status_code=400, detail="Cannot reschedule to a past timestamp")

    # Fetch doctor limits
    doctor = db.query(Doctor).filter(Doctor.id == appt.doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor no longer exists")

    if not (doctor.start_hour <= appt_update.slot.hour < doctor.end_hour):
        raise HTTPException(
            status_code=400,
            detail=f"Slot must be within doctor's working hours ({doctor.start_hour}:00 - {doctor.end_hour}:00)",
        )

    # Double Booking Block
    existing = db.query(Appointment).filter(
        Appointment.doctor_id == appt.doctor_id,
        Appointment.slot == appt_update.slot,
        Appointment.id != appointment_id
    ).first()
    if existing:
        raise HTTPException(status_code=409, detail="This time slot is already booked for the selected doctor")

    appt.slot = appt_update.slot
    db.commit()
    db.refresh(appt)
    return appt


@router.patch("/{appointment_id}/status", response_model=AppointmentResponse)
def update_appointment_status(
    appointment_id: int,
    status_update: AppointmentStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Mark an appointment as COMPLETED or CANCELLED.
    """
    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")

    if current_user.role == "USER" and appt.patient_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only modify your own appointments")

    status_val = status_update.status.upper()
    if status_val not in ["SCHEDULED", "COMPLETED", "CANCELLED"]:
        raise HTTPException(status_code=400, detail="Invalid status")

    if status_val == "COMPLETED" and datetime.now() < appt.slot:
        raise HTTPException(status_code=400, detail="Cannot complete appointment before scheduled time")

    appt.status = status_val
    db.commit()
    db.refresh(appt)
    return appt
