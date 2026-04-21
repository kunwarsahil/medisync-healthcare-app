"""
Seed script for MediSync database.

Creates initial users (admin, doctors, patients) with properly hashed
passwords and links them to doctor profiles and sample appointments.

Usage:
    cd backend
    venv\\Scripts\\activate
    python seed_data.py
"""
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))

from app.infrastructure.database import engine, SessionLocal, Base
from app.domain.entities import Account, Physician, Visit
from app.core.security import hash_password
from datetime import datetime


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # Check if already seeded
        if db.query(Account).first():
            print("[!] Database already has data. Drop tables first or delete healthcare.db to re-seed.")
            return

        # ── Accounts ─────────────────────────────────────────────────────────
        admin = Account(
            name="Admin",
            email="admin@healthdesk.com",
            password=hash_password("admin123"),
            role="ADMIN",
        )

        doc_accounts = [
            Account(name="Dr. Sarah Johnson", email="sarah@healthdesk.com", password=hash_password("doctor123"), role="DOCTOR"),
            Account(name="Dr. Michael Chen", email="michael@healthdesk.com", password=hash_password("doctor123"), role="DOCTOR"),
            Account(name="Dr. Priya Sharma", email="priya@healthdesk.com", password=hash_password("doctor123"), role="DOCTOR"),
            Account(name="Dr. James Wilson", email="james@healthdesk.com", password=hash_password("doctor123"), role="DOCTOR"),
            Account(name="Dr. Emily Davis", email="emily@healthdesk.com", password=hash_password("doctor123"), role="DOCTOR"),
        ]

        patients = [
            Account(name="Alice Thompson", email="alice@example.com", password=hash_password("patient123"), role="USER"),
            Account(name="Bob Martinez", email="bob@example.com", password=hash_password("patient123"), role="USER"),
            Account(name="Carol White", email="carol@example.com", password=hash_password("patient123"), role="USER"),
            Account(name="David Brown", email="david@example.com", password=hash_password("patient123"), role="USER"),
        ]

        db.add_all([admin] + doc_accounts + patients)
        db.flush()

        # ── Physicians (profiles linked to DOCTOR-role accounts) ─────────────
        physicians = [
            Physician(name="Dr. Sarah Johnson", specialization="Cardiology", start_hour=9, end_hour=17, user_id=doc_accounts[0].id),
            Physician(name="Dr. Michael Chen", specialization="Neurology", start_hour=8, end_hour=16, user_id=doc_accounts[1].id),
            Physician(name="Dr. Priya Sharma", specialization="Orthopedics", start_hour=10, end_hour=18, user_id=doc_accounts[2].id),
            Physician(name="Dr. James Wilson", specialization="Dermatology", start_hour=9, end_hour=15, user_id=doc_accounts[3].id),
            Physician(name="Dr. Emily Davis", specialization="Pediatrics", start_hour=8, end_hour=14, user_id=doc_accounts[4].id),
        ]
        db.add_all(physicians)
        db.flush()

        # ── Visits (patients booking with physicians) ────────────────────────
        visits = [
            Visit(doctor_id=physicians[0].id, patient_id=patients[0].id, slot=datetime(2026, 5, 15, 9, 0)),
            Visit(doctor_id=physicians[0].id, patient_id=patients[1].id, slot=datetime(2026, 5, 15, 10, 0)),
            Visit(doctor_id=physicians[1].id, patient_id=patients[2].id, slot=datetime(2026, 5, 15, 8, 0)),
            Visit(doctor_id=physicians[2].id, patient_id=patients[0].id, slot=datetime(2026, 5, 16, 11, 0)),
            Visit(doctor_id=physicians[3].id, patient_id=patients[1].id, slot=datetime(2026, 5, 16, 9, 0)),
            Visit(doctor_id=physicians[4].id, patient_id=patients[3].id, slot=datetime(2026, 5, 17, 8, 0)),
        ]
        db.add_all(visits)

        db.commit()

        print("[OK] Database seeded successfully!")
        print(f"   Accounts:    {db.query(Account).count()}  (1 admin, 5 doctors, 4 patients)")
        print(f"   Physicians:  {db.query(Physician).count()}")
        print(f"   Visits:      {db.query(Visit).count()}")
        print()
        print("   Login credentials:")
        print("   -------------------------------------------------")
        print("   admin@healthdesk.com    / admin123   (ADMIN)")
        print("   sarah@healthdesk.com    / doctor123  (DOCTOR)")
        print("   alice@example.com       / patient123 (USER)")

    except Exception as e:
        db.rollback()
        print(f"[ERROR] Seeding failed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
