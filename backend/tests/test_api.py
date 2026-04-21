"""
Backend tests for Healthcare Appointment Booking System.
Covers: JWT auth, role-based access, CRUD operations, business rules, and edge cases.

Test DB: in-memory SQLite with StaticPool (shared connection).
Dependency override: get_db → TestingSessionLocal.
Each test auto-resets the DB via the reset_db fixture.
"""
import pytest
import time
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, StaticPool
from sqlalchemy.orm import sessionmaker

from app.database.database import Base, get_db
from app.models.models import Doctor, Appointment, User  # noqa: F401
from app.utils.security import hash_password
from app.utils.auth import create_access_token

# ── Test database (shared in-memory SQLite) ──────────────────────────────────
test_engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


from app.main import app  # noqa: E402
app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_db():
    """Drop and recreate all tables before every test."""
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)
    yield


# ═══════════════════════════════════════════════════════════════════════════════
#  HELPERS
# ═══════════════════════════════════════════════════════════════════════════════

def create_admin():
    """Insert an ADMIN user directly (can't self-register as admin) and return JWT."""
    db = TestingSessionLocal()
    admin = User(name="Admin", email="admin@test.com",
                 password=hash_password("admin123"), role="ADMIN")
    db.add(admin)
    db.commit()
    db.close()
    return login_token("admin@test.com", "admin123")


def register_user(name="Test User", email="user@test.com",
                   password="password123", role="USER"):
    """Register a user via the API and return the response object."""
    return client.post("/auth/register", json={
        "name": name, "email": email, "password": password, "role": role,
    })


def login_token(email, password):
    """Login and return the bearer token string."""
    resp = client.post("/auth/login",
                       data={"username": email, "password": password})
    assert resp.status_code == 200, f"Login failed: {resp.json()}"
    return resp.json()["access_token"]


def auth(token):
    """Return Authorization header dict."""
    return {"Authorization": f"Bearer {token}"}


def user_token(email="user@test.com", name="Test User"):
    """Register + login a USER, return (token, user_id)."""
    r = register_user(name=name, email=email)
    assert r.status_code == 201
    return login_token(email, "password123"), r.json()["id"]


def doctor_token(email="doc@test.com", name="Dr. Test"):
    """Register + login a DOCTOR-role user, return (token, user_id)."""
    r = register_user(name=name, email=email, role="DOCTOR")
    assert r.status_code == 201
    return login_token(email, "password123"), r.json()["id"]


def setup_doctor():
    """Create an admin + a doctor profile, return (admin_token, doctor_id)."""
    admin_token = create_admin()
    doc = client.post("/doctors/", json=DOCTOR_PAYLOAD, headers=auth(admin_token))
    return admin_token, doc.json()["id"]


DOCTOR_PAYLOAD = {
    "name": "Dr. Alice",
    "specialization": "Cardiology",
    "start_hour": 9,
    "end_hour": 17,
}


# ═══════════════════════════════════════════════════════════════════════════════
#  1. JWT LOGIN TESTS
# ═══════════════════════════════════════════════════════════════════════════════

class TestJWTLogin:
    """JWT token issuance and validation."""

    def test_login_returns_valid_jwt(self):
        register_user()
        resp = client.post("/auth/login",
                           data={"username": "user@test.com", "password": "password123"})
        assert resp.status_code == 200
        data = resp.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"
        assert data["user"]["email"] == "user@test.com"
        assert data["user"]["role"] == "USER"

    def test_login_token_grants_access(self):
        register_user()
        token = login_token("user@test.com", "password123")
        resp = client.get("/auth/me", headers=auth(token))
        assert resp.status_code == 200
        assert resp.json()["email"] == "user@test.com"

    def test_login_wrong_password_401(self):
        register_user()
        resp = client.post("/auth/login",
                           data={"username": "user@test.com", "password": "wrong"})
        assert resp.status_code == 401
        assert "Invalid" in resp.json()["detail"]

    def test_login_nonexistent_user_401(self):
        resp = client.post("/auth/login",
                           data={"username": "nobody@test.com", "password": "abc123"})
        assert resp.status_code == 401

    def test_expired_token_rejected(self):
        """A token with 0-second expiry should be rejected."""
        register_user()
        from datetime import timedelta
        expired_token = create_access_token(
            {"sub": "1", "role": "USER"},
            expires_delta=timedelta(seconds=-1),
        )
        resp = client.get("/auth/me", headers=auth(expired_token))
        assert resp.status_code == 401

    def test_malformed_token_rejected(self):
        resp = client.get("/auth/me", headers={"Authorization": "Bearer garbage.token.here"})
        assert resp.status_code == 401

    def test_missing_token_rejected(self):
        assert client.get("/auth/me").status_code == 401

    def test_empty_bearer_rejected(self):
        resp = client.get("/auth/me", headers={"Authorization": "Bearer "})
        assert resp.status_code == 401

    def test_wrong_scheme_rejected(self):
        register_user()
        token = login_token("user@test.com", "password123")
        resp = client.get("/auth/me", headers={"Authorization": f"Basic {token}"})
        assert resp.status_code == 401


# ═══════════════════════════════════════════════════════════════════════════════
#  2. REGISTRATION TESTS
# ═══════════════════════════════════════════════════════════════════════════════

class TestRegistration:
    """User registration validation and constraints."""

    def test_register_user_success(self):
        resp = register_user()
        assert resp.status_code == 201
        data = resp.json()
        assert data["email"] == "user@test.com"
        assert data["role"] == "USER"
        assert "password" not in data  # must never leak password hash

    def test_register_doctor_role(self):
        resp = register_user(name="Dr. Bob", email="bob@test.com", role="DOCTOR")
        assert resp.status_code == 201
        assert resp.json()["role"] == "DOCTOR"

    def test_register_admin_blocked(self):
        """ADMIN role cannot be created via self-registration."""
        resp = register_user(role="ADMIN")
        assert resp.status_code == 403

    def test_register_duplicate_email(self):
        register_user()
        resp = register_user()
        assert resp.status_code == 409

    def test_register_name_too_short(self):
        assert register_user(name="A").status_code == 422

    def test_register_password_too_short(self):
        assert register_user(password="12345").status_code == 422

    def test_register_invalid_email(self):
        assert register_user(email="notanemail").status_code == 422


# ═══════════════════════════════════════════════════════════════════════════════
#  3. ROLE-BASED ACCESS TESTS
# ═══════════════════════════════════════════════════════════════════════════════

class TestRoleAccess:
    """Verify each endpoint enforces the correct role restrictions."""

    # ── Doctors endpoints ─────────────────────────────────────────────────

    def test_create_doctor_admin_allowed(self):
        token = create_admin()
        assert client.post("/doctors/", json=DOCTOR_PAYLOAD,
                           headers=auth(token)).status_code == 201

    def test_create_doctor_user_forbidden(self):
        token, _ = user_token()
        assert client.post("/doctors/", json=DOCTOR_PAYLOAD,
                           headers=auth(token)).status_code == 403

    def test_create_doctor_doctor_role_forbidden(self):
        token, _ = doctor_token()
        assert client.post("/doctors/", json=DOCTOR_PAYLOAD,
                           headers=auth(token)).status_code == 403

    def test_create_doctor_no_auth(self):
        assert client.post("/doctors/", json=DOCTOR_PAYLOAD).status_code == 401

    def test_list_doctors_any_authenticated(self):
        admin_tk = create_admin()
        client.post("/doctors/", json=DOCTOR_PAYLOAD, headers=auth(admin_tk))

        # USER can list
        tk_user, _ = user_token()
        assert client.get("/doctors/", headers=auth(tk_user)).status_code == 200

        # DOCTOR can list
        tk_doc, _ = doctor_token()
        assert client.get("/doctors/", headers=auth(tk_doc)).status_code == 200

    def test_list_doctors_no_auth(self):
        assert client.get("/doctors/").status_code == 401

    def test_delete_doctor_admin_allowed(self):
        token = create_admin()
        doc_id = client.post("/doctors/", json=DOCTOR_PAYLOAD,
                             headers=auth(token)).json()["id"]
        assert client.delete(f"/doctors/{doc_id}",
                             headers=auth(token)).status_code == 204

    def test_delete_doctor_user_forbidden(self):
        admin_tk = create_admin()
        doc_id = client.post("/doctors/", json=DOCTOR_PAYLOAD,
                             headers=auth(admin_tk)).json()["id"]
        token, _ = user_token()
        assert client.delete(f"/doctors/{doc_id}",
                             headers=auth(token)).status_code == 403

    def test_delete_doctor_doctor_role_forbidden(self):
        admin_tk = create_admin()
        doc_id = client.post("/doctors/", json=DOCTOR_PAYLOAD,
                             headers=auth(admin_tk)).json()["id"]
        token, _ = doctor_token()
        assert client.delete(f"/doctors/{doc_id}",
                             headers=auth(token)).status_code == 403

    # ── Appointments endpoints ────────────────────────────────────────────

    def test_book_appointment_user_allowed(self):
        _, doc_id = setup_doctor()
        token, _ = user_token()
        resp = client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T10:00:00",
        }, headers=auth(token))
        assert resp.status_code == 201

    def test_book_appointment_admin_forbidden(self):
        admin_tk, doc_id = setup_doctor()
        resp = client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T10:00:00",
        }, headers=auth(admin_tk))
        assert resp.status_code == 403

    def test_book_appointment_doctor_forbidden(self):
        _, doc_id = setup_doctor()
        token, _ = doctor_token()
        resp = client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T10:00:00",
        }, headers=auth(token))
        assert resp.status_code == 403

    def test_book_appointment_no_auth(self):
        _, doc_id = setup_doctor()
        assert client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T10:00:00",
        }).status_code == 401

    def test_list_appointments_no_auth(self):
        assert client.get("/appointments/").status_code == 401


# ═══════════════════════════════════════════════════════════════════════════════
#  4. CREATE DOCTOR (ADMIN) TESTS
# ═══════════════════════════════════════════════════════════════════════════════

class TestCreateDoctor:
    """Doctor creation by ADMIN with validation."""

    def test_create_doctor_all_fields(self):
        token = create_admin()
        resp = client.post("/doctors/", json=DOCTOR_PAYLOAD, headers=auth(token))
        assert resp.status_code == 201
        data = resp.json()
        assert data["name"] == "Dr. Alice"
        assert data["specialization"] == "Cardiology"
        assert data["start_hour"] == 9
        assert data["end_hour"] == 17
        assert "id" in data

    def test_create_doctor_with_user_id(self):
        token = create_admin()
        doc_user = register_user(name="Dr. Linked", email="linked@test.com", role="DOCTOR")
        resp = client.post("/doctors/", json={
            **DOCTOR_PAYLOAD, "user_id": doc_user.json()["id"],
        }, headers=auth(token))
        assert resp.status_code == 201
        assert resp.json()["user_id"] == doc_user.json()["id"]

    def test_create_doctor_name_too_short(self):
        token = create_admin()
        payload = {**DOCTOR_PAYLOAD, "name": "Ab"}
        resp = client.post("/doctors/", json=payload, headers=auth(token))
        assert resp.status_code == 422

    def test_create_doctor_empty_specialization(self):
        token = create_admin()
        payload = {**DOCTOR_PAYLOAD, "specialization": "  "}
        resp = client.post("/doctors/", json=payload, headers=auth(token))
        assert resp.status_code == 422

    def test_create_doctor_hours_reversed(self):
        token = create_admin()
        payload = {**DOCTOR_PAYLOAD, "start_hour": 17, "end_hour": 9}
        assert client.post("/doctors/", json=payload, headers=auth(token)).status_code == 422

    def test_create_doctor_hours_equal(self):
        token = create_admin()
        payload = {**DOCTOR_PAYLOAD, "start_hour": 12, "end_hour": 12}
        assert client.post("/doctors/", json=payload, headers=auth(token)).status_code == 422

    def test_create_doctor_hours_out_of_range(self):
        token = create_admin()
        payload = {**DOCTOR_PAYLOAD, "start_hour": 25, "end_hour": 26}
        assert client.post("/doctors/", json=payload, headers=auth(token)).status_code == 422

    def test_get_doctor_by_id(self):
        token = create_admin()
        doc_id = client.post("/doctors/", json=DOCTOR_PAYLOAD, headers=auth(token)).json()["id"]
        resp = client.get(f"/doctors/{doc_id}", headers=auth(token))
        assert resp.status_code == 200
        assert resp.json()["name"] == "Dr. Alice"

    def test_get_nonexistent_doctor(self):
        token = create_admin()
        assert client.get("/doctors/9999", headers=auth(token)).status_code == 404


# ═══════════════════════════════════════════════════════════════════════════════
#  5. DELETE DOCTOR (ADMIN) TESTS
# ═══════════════════════════════════════════════════════════════════════════════

class TestDeleteDoctor:
    """Doctor deletion by ADMIN, including cascade behavior."""

    def test_delete_doctor_success(self):
        token = create_admin()
        doc_id = client.post("/doctors/", json=DOCTOR_PAYLOAD, headers=auth(token)).json()["id"]
        assert client.delete(f"/doctors/{doc_id}", headers=auth(token)).status_code == 204
        # Confirm it's gone
        assert client.get(f"/doctors/{doc_id}", headers=auth(token)).status_code == 404

    def test_delete_nonexistent_doctor(self):
        token = create_admin()
        assert client.delete("/doctors/9999", headers=auth(token)).status_code == 404

    def test_delete_doctor_cascades_appointments(self):
        """Deleting a doctor should also delete their appointments."""
        admin_tk, doc_id = setup_doctor()
        user_tk, _ = user_token()
        client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T10:00:00",
        }, headers=auth(user_tk))

        # Verify appointment exists
        all_appts = client.get("/appointments/", headers=auth(admin_tk)).json()
        assert len(all_appts) == 1

        # Delete doctor
        client.delete(f"/doctors/{doc_id}", headers=auth(admin_tk))

        # Appointments should be gone
        all_appts = client.get("/appointments/", headers=auth(admin_tk)).json()
        assert len(all_appts) == 0

    def test_delete_doctor_user_forbidden(self):
        admin_tk, doc_id = setup_doctor()
        user_tk, _ = user_token()
        assert client.delete(f"/doctors/{doc_id}", headers=auth(user_tk)).status_code == 403


# ═══════════════════════════════════════════════════════════════════════════════
#  6. BOOK APPOINTMENT (USER) TESTS
# ═══════════════════════════════════════════════════════════════════════════════

class TestBookAppointment:
    """Appointment booking — business rules and patient auto-assignment."""

    def test_book_success_patient_auto_set(self):
        """patient_id should be automatically set to the logged-in user."""
        _, doc_id = setup_doctor()
        token, uid = user_token()
        resp = client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T10:00:00",
        }, headers=auth(token))
        assert resp.status_code == 201
        data = resp.json()
        assert data["patient_id"] == uid
        assert data["doctor_id"] == doc_id

    def test_book_nonexistent_doctor(self):
        token, _ = user_token()
        resp = client.post("/appointments/", json={
            "doctor_id": 9999, "slot": "2026-06-15T10:00:00",
        }, headers=auth(token))
        assert resp.status_code == 404
        assert "Doctor not found" in resp.json()["detail"]

    def test_book_multiple_slots_same_doctor(self):
        """Same user can book different time slots with the same doctor."""
        _, doc_id = setup_doctor()
        token, _ = user_token()
        assert client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T09:00:00",
        }, headers=auth(token)).status_code == 201
        assert client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T10:00:00",
        }, headers=auth(token)).status_code == 201


# ═══════════════════════════════════════════════════════════════════════════════
#  7. PREVENT DOUBLE BOOKING TESTS
# ═══════════════════════════════════════════════════════════════════════════════

class TestDoubleBooking:
    """Same doctor + same slot → 409 Conflict."""

    def test_same_doctor_same_slot_different_patients(self):
        _, doc_id = setup_doctor()
        t1, _ = user_token(email="a@test.com", name="User A")
        t2, _ = user_token(email="b@test.com", name="User B")
        slot = "2026-06-15T10:00:00"

        assert client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": slot,
        }, headers=auth(t1)).status_code == 201

        resp = client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": slot,
        }, headers=auth(t2))
        assert resp.status_code == 409
        assert "already booked" in resp.json()["detail"]

    def test_same_doctor_same_slot_same_patient(self):
        """Even the same patient can't double-book the same slot."""
        _, doc_id = setup_doctor()
        token, _ = user_token()
        slot = "2026-06-15T10:00:00"

        assert client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": slot,
        }, headers=auth(token)).status_code == 201

        resp = client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": slot,
        }, headers=auth(token))
        assert resp.status_code == 409

    def test_different_doctors_same_slot_allowed(self):
        """Different doctors can have the same time slot booked."""
        admin_tk = create_admin()
        d1 = client.post("/doctors/", json=DOCTOR_PAYLOAD, headers=auth(admin_tk)).json()["id"]
        d2 = client.post("/doctors/", json={
            **DOCTOR_PAYLOAD, "name": "Dr. Bob", "specialization": "Neurology",
        }, headers=auth(admin_tk)).json()["id"]

        token, _ = user_token()
        slot = "2026-06-15T10:00:00"
        assert client.post("/appointments/", json={
            "doctor_id": d1, "slot": slot,
        }, headers=auth(token)).status_code == 201
        assert client.post("/appointments/", json={
            "doctor_id": d2, "slot": slot,
        }, headers=auth(token)).status_code == 201

    def test_same_doctor_different_slot_allowed(self):
        _, doc_id = setup_doctor()
        t1, _ = user_token(email="a@test.com", name="User A")
        t2, _ = user_token(email="b@test.com", name="User B")

        assert client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T10:00:00",
        }, headers=auth(t1)).status_code == 201
        assert client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T11:00:00",
        }, headers=auth(t2)).status_code == 201


# ═══════════════════════════════════════════════════════════════════════════════
#  8. REJECT INVALID WORKING HOURS TESTS
# ═══════════════════════════════════════════════════════════════════════════════

class TestWorkingHours:
    """Appointments must fall within doctor.start_hour <= slot.hour < doctor.end_hour."""

    def test_slot_at_exact_start_hour_valid(self):
        """start_hour=9, booking at 09:00 → allowed."""
        _, doc_id = setup_doctor()  # 9–17
        token, _ = user_token()
        resp = client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T09:00:00",
        }, headers=auth(token))
        assert resp.status_code == 201

    def test_slot_at_exact_end_hour_rejected(self):
        """end_hour=17, booking at 17:00 → rejected (end is exclusive)."""
        _, doc_id = setup_doctor()  # 9–17
        token, _ = user_token()
        resp = client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T17:00:00",
        }, headers=auth(token))
        assert resp.status_code == 400
        assert "working hours" in resp.json()["detail"]

    def test_slot_one_before_end_hour_valid(self):
        """end_hour=17, booking at 16:00 → allowed."""
        _, doc_id = setup_doctor()  # 9–17
        token, _ = user_token()
        resp = client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T16:00:00",
        }, headers=auth(token))
        assert resp.status_code == 201

    def test_slot_before_start_hour_rejected(self):
        _, doc_id = setup_doctor()  # 9–17
        token, _ = user_token()
        resp = client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T07:00:00",
        }, headers=auth(token))
        assert resp.status_code == 400

    def test_slot_after_end_hour_rejected(self):
        _, doc_id = setup_doctor()  # 9–17
        token, _ = user_token()
        resp = client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T20:00:00",
        }, headers=auth(token))
        assert resp.status_code == 400
        assert "working hours" in resp.json()["detail"]

    def test_slot_midnight_rejected(self):
        """Doctor works 9–17, midnight slot should be rejected."""
        _, doc_id = setup_doctor()
        token, _ = user_token()
        resp = client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T00:00:00",
        }, headers=auth(token))
        assert resp.status_code == 400


# ═══════════════════════════════════════════════════════════════════════════════
#  9. CANCEL AUTHORIZATION TESTS
# ═══════════════════════════════════════════════════════════════════════════════

class TestCancelAuthorization:
    """Only the appointment owner (USER) or ADMIN can cancel."""

    def test_user_cancels_own(self):
        _, doc_id = setup_doctor()
        token, _ = user_token()
        appt_id = client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T11:00:00",
        }, headers=auth(token)).json()["id"]
        assert client.delete(f"/appointments/{appt_id}", headers=auth(token)).status_code == 204

    def test_admin_cancels_any(self):
        admin_tk, doc_id = setup_doctor()
        user_tk, _ = user_token()
        appt_id = client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T11:00:00",
        }, headers=auth(user_tk)).json()["id"]
        assert client.delete(f"/appointments/{appt_id}", headers=auth(admin_tk)).status_code == 204

    def test_other_user_cannot_cancel(self):
        _, doc_id = setup_doctor()
        t1, _ = user_token(email="owner@test.com", name="Owner")
        t2, _ = user_token(email="other@test.com", name="Other")

        appt_id = client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T11:00:00",
        }, headers=auth(t1)).json()["id"]
        resp = client.delete(f"/appointments/{appt_id}", headers=auth(t2))
        assert resp.status_code == 403
        assert "own appointments" in resp.json()["detail"]

    def test_doctor_role_cannot_cancel(self):
        """DOCTOR role is not authorized to cancel appointments."""
        _, doc_id = setup_doctor()
        user_tk, _ = user_token()
        appt_id = client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T11:00:00",
        }, headers=auth(user_tk)).json()["id"]

        doc_tk, _ = doctor_token()
        resp = client.delete(f"/appointments/{appt_id}", headers=auth(doc_tk))
        assert resp.status_code == 403

    def test_cancel_nonexistent_appointment(self):
        token, _ = user_token()
        assert client.delete("/appointments/9999", headers=auth(token)).status_code == 404

    def test_cancel_no_auth(self):
        assert client.delete("/appointments/1").status_code == 401

    def test_cancelled_appointment_disappears_from_list(self):
        admin_tk, doc_id = setup_doctor()
        user_tk, _ = user_token()

        appt_id = client.post("/appointments/", json={
            "doctor_id": doc_id, "slot": "2026-06-15T11:00:00",
        }, headers=auth(user_tk)).json()["id"]

        # Before cancel
        before = client.get("/appointments/", headers=auth(admin_tk)).json()
        assert len(before) == 1

        # Cancel
        client.delete(f"/appointments/{appt_id}", headers=auth(user_tk))

        # After cancel
        after = client.get("/appointments/", headers=auth(admin_tk)).json()
        assert len(after) == 0


# ═══════════════════════════════════════════════════════════════════════════════
#  10. ROLE-FILTERED APPOINTMENT LISTING TESTS
# ═══════════════════════════════════════════════════════════════════════════════

class TestAppointmentListing:
    """Appointments are filtered by role: ADMIN=all, DOCTOR=own, USER=own."""

    def test_admin_sees_all_appointments(self):
        admin_tk, doc_id = setup_doctor()
        t1, _ = user_token(email="u1@test.com", name="User 1")
        t2, _ = user_token(email="u2@test.com", name="User 2")

        client.post("/appointments/", json={"doctor_id": doc_id, "slot": "2026-06-15T09:00:00"}, headers=auth(t1))
        client.post("/appointments/", json={"doctor_id": doc_id, "slot": "2026-06-15T10:00:00"}, headers=auth(t2))

        resp = client.get("/appointments/", headers=auth(admin_tk))
        assert resp.status_code == 200
        assert len(resp.json()) == 2

    def test_user_sees_only_own(self):
        admin_tk, doc_id = setup_doctor()
        t1, _ = user_token(email="u1@test.com", name="User 1")
        t2, _ = user_token(email="u2@test.com", name="User 2")

        client.post("/appointments/", json={"doctor_id": doc_id, "slot": "2026-06-15T09:00:00"}, headers=auth(t1))
        client.post("/appointments/", json={"doctor_id": doc_id, "slot": "2026-06-15T10:00:00"}, headers=auth(t2))

        resp = client.get("/appointments/", headers=auth(t1))
        assert resp.status_code == 200
        assert len(resp.json()) == 1
        assert resp.json()[0]["slot"] == "2026-06-15T09:00:00"

    def test_doctor_sees_only_own_patients(self):
        admin_tk = create_admin()

        # Create linked doctor
        doc_user = register_user(name="Dr. Bob", email="drbob@test.com", role="DOCTOR")
        doc_tk = login_token("drbob@test.com", "password123")
        doc = client.post("/doctors/", json={
            **DOCTOR_PAYLOAD, "name": "Dr. Bob", "user_id": doc_user.json()["id"],
        }, headers=auth(admin_tk)).json()

        # Another doctor (not linked to doc_user)
        other_doc = client.post("/doctors/", json={
            "name": "Dr. Other", "specialization": "Neurology",
            "start_hour": 8, "end_hour": 16,
        }, headers=auth(admin_tk)).json()

        # Two patients
        t1, _ = user_token(email="p1@test.com", name="Patient 1")
        t2, _ = user_token(email="p2@test.com", name="Patient 2")

        client.post("/appointments/", json={"doctor_id": doc["id"], "slot": "2026-06-15T10:00:00"}, headers=auth(t1))
        client.post("/appointments/", json={"doctor_id": other_doc["id"], "slot": "2026-06-15T09:00:00"}, headers=auth(t2))

        # Doctor Bob should only see the appointment for their profile
        resp = client.get("/appointments/", headers=auth(doc_tk))
        assert resp.status_code == 200
        assert len(resp.json()) == 1
        assert resp.json()[0]["doctor_id"] == doc["id"]

    def test_doctor_without_profile_sees_empty(self):
        """A DOCTOR-role user with no doctor profile should see 0 appointments."""
        setup_doctor()
        doc_tk, _ = doctor_token(email="orphan@test.com", name="Dr. Orphan")
        resp = client.get("/appointments/", headers=auth(doc_tk))
        assert resp.status_code == 200
        assert len(resp.json()) == 0

    def test_user_with_no_appointments_sees_empty(self):
        setup_doctor()
        token, _ = user_token()
        resp = client.get("/appointments/", headers=auth(token))
        assert resp.status_code == 200
        assert len(resp.json()) == 0


# ═══════════════════════════════════════════════════════════════════════════════
#  11. HEALTH CHECK (public, no auth)
# ═══════════════════════════════════════════════════════════════════════════════

class TestHealthCheck:
    def test_root(self):
        resp = client.get("/")
        assert resp.status_code == 200
        assert "docs" in resp.json()

    def test_health(self):
        resp = client.get("/health")
        assert resp.status_code == 200
        assert resp.json()["status"] == "healthy"
