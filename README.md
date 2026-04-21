# HealthDesk 🩺

**HealthDesk** is a full-stack Healthcare Appointment Booking System where patients can book, reschedule, and manage appointments, and admins manage doctors. Built with a modern React frontend and a high-performance FastAPI backend, the system enforces strict role-based access and real-time conflict prevention.

---

## 🚀 Project Overview

The platform uses a role-based access architecture ensuring strict data privacy and localized view logic. Patients can seamlessly search for available providers and book specific time slots. On the backend, real-time conflict detection ensures no two patients can double-book a slot, while custom-built APIs serve optimized data feeds directly back to intuitive dashboards.

---

## 🔑 Demo Accounts

Use the following demo accounts to explore different roles and features of the system. You can also create your own patient account using the signup option.

### 👑 Admin (System Manager)
- **Email:** admin@medisync.com
- **Password:** admin123

**Capabilities:**
- Add new doctors with specialization and working hours
- Delete doctors from the system
- View and manage all appointments
- Access full system controls

---

### 👤 Patient (User)
- **Email:** alice@example.com
- **Password:** patient123

**Capabilities:**
- Register a new account (signup available)
- Browse available doctors
- Book appointments
- Reschedule appointments (not allowed within 1 hour of scheduled time)
- Cancel appointments
- View all personal appointments

---

> **Note:** Demo accounts are pre-seeded and ready to use upon application startup.

---

## 🏗️ System Overview

- Admin manages doctors and oversees all appointments
- Patients can register and manage their appointments
- Appointment slots are generated dynamically based on doctor working hours
- System prevents double booking of time slots
- Rescheduling is restricted within 1 hour of the appointment time

---

## ✨ Key Features

- Doctor appointment booking system
- Role-based access (Admin & Patient)
- Add/Delete doctors (Admin only)
- Appointment booking with time slot selection
- Reschedule appointments with 1-hour restriction enforcement
- Cancel appointments
- Real-time slot validation and conflict prevention
- Dark / Light mode UI with smooth transitions
- Clean and responsive frontend design
- Auto-refresh on appointment pages every 20 seconds

---

## 🛠️ Technology Stack

**Frontend:**
- **React.js (v18)** — UI Library
- **React Router v6** — Advanced hierarchical routing and protected contexts
- **TailwindCSS** — Utility-first styling with comprehensive dark mode support
- **Axios** — Networking via HTTP interceptors for automatic JWT injection

**Backend:**
- **FastAPI** — High-performance asynchronous API framework
- **Python 3** — Core language
- **SQLAlchemy (ORM)** & **Alembic** — Schema definition and migrations
- **SQLite** — Lightweight SQL database (file: `backend/healthcare.db`)
- **JWT (OAuth 2.0)** — Stateless verification and security

---

## ⚙️ Setup Instructions

A fully automated script handles the entire installation procedure.

### Prerequisites
- **Python 3.9+**
- **Node.js 18+**

### Step 1 — Install Dependencies

In the root of the project directory, double-click or run:
```bash
setupdev.bat
```
This script will:
- Create the Python virtual environment (`venv`)
- Install all backend dependencies from `requirements.txt`
- Run Alembic database migrations
- Run `npm install` on the frontend

### Step 2 — Seed the Database (First-time only)

To populate the database with demo doctors, patients, and appointments:
```bash
cd backend
venv\Scripts\activate
python seed_data.py
```

> ⚠️ Skip this step if the database already has data (e.g., when running from a shared zip file).

---

## 🏃 Run the Application

Double-click or run the launch script from the project root:
```bash
runapplication.bat
```

This opens two terminal windows and starts both servers. Access the app via:

| Service | URL |
|---|---|
| **Frontend UI** | [http://localhost:3000](http://localhost:3000) |
| **Backend API** | [http://localhost:8000](http://localhost:8000) |
| **API Docs (Swagger)** | [http://localhost:8000/docs](http://localhost:8000/docs) |

> To stop the application, simply close the terminal windows.

---

## 📚 API Documentation (Swagger)

FastAPI automatically generates interactive Swagger documentation mapping out all endpoints, schemas, and return models.

Once the backend server is running, navigate to:  
👉 **[http://localhost:8000/docs](http://localhost:8000/docs)**

From here, you can authenticate via the `Authorize` button using any demo credentials and test all endpoints directly from your browser.

---

## 📦 Sharing the Project

When sharing via ZIP file:
- Include the `backend/healthcare.db` file so all seeded data is preserved
- The recipient only needs to run `setupdev.bat` then `runapplication.bat`

---

## ☁️ Cloud Deployment

The repository is pre-configured and ready to be deployed to the cloud!

### 🟢 Backend (Render)
1. Log into [Render](https://render.com) and click **Create → Blueprint**.
2. Connect this GitHub repository.
3. Render will automatically detect the `render.yaml` file natively.
4. Render will gracefully spin up a free PostgreSQL database, install the Python backend, migrate Alembic, and seed the default accounts!

### 🔺 Frontend (Vercel)
1. Log into [Vercel](https://vercel.com) and click **Add New → Project**.
2. Import this GitHub repository.
3. Open **Framework Preset** and select **Create React App**.
4. Open **Root Directory** and click **Edit** → select `frontend`.
5. Under **Environment Variables**, add:
   - `REACT_APP_API_URL` = `<YOUR_RENDER_BACKEND_URL>`
6. Click **Deploy**. Vercel will build React and safely serve the UI using the pre-configured `vercel.json` fallback routing.

---

## 💻 Python SDK Usage

Through the Swagger API, a robust Python SDK has been auto-generated providing complete, type-hinted programmatic access to the database.

**Installation:**
```bash
pip install ./health_sdk
```

**Example:**
```python
from healthcare_appointment_booking_api_client import Client, AuthenticatedClient
from healthcare_appointment_booking_api_client.api.authentication import login_for_access_token_token_post
from healthcare_appointment_booking_api_client.api.doctors import get_doctors_doctors_get
from healthcare_appointment_booking_api_client.models import BodyLoginForAccessTokenTokenPost

# 1. Connect Client
client = Client(base_url="http://localhost:8000")

# 2. Login (JWT)
login_data = BodyLoginForAccessTokenTokenPost(username="admin@healthdesk.com", password="admin123")
token_response = login_for_access_token_token_post.sync(client=client, body=login_data)

# 3. Mount Authenticated Client & Consume
auth_client = AuthenticatedClient(base_url="http://localhost:8000", token=token_response.access_token)
doctors = get_doctors_doctors_get.sync(client=auth_client)

for doc in doctors:
    print(f"Dr. {doc.name} - {doc.specialization}")
```
