# HealthDesk - Full Project Analysis & Details

Based on a thorough review of the project's codebase, here are the exact and proper details of what makes up the **HealthDesk** application, including the technology stack, architecture, data models, and features.

---

## 🛠️ 1. Project Technology Stack

### **Backend**
The backend runs on **Python** and uses a modern, high-performance async framework.
- **Framework**: `FastAPI` (v0.111.0)
- **Server**: `Uvicorn` (v0.29.0)
- **Database**: `SQLite` (`healthcare.db`)
- **ORM**: `SQLAlchemy` (v2.0.30)
- **Migrations**: `Alembic` (v1.13.1)
- **Data Validation**: `Pydantic` (v2.7.1)
- **Environment variables**: `python-dotenv`
- **Testing**: `pytest` and `pytest-asyncio` with `httpx`

### **Frontend**
The frontend is a Single Page Application (SPA) built using Create React App.
- **Framework**: `React` (v18.2.0)
- **Routing**: `react-router-dom` (v6.22.0)
- **API Client**: `Axios` (v1.6.0)
- **Charts/Analytics**: `recharts` (v2.12.0)
- **Notifications**: `react-hot-toast` (v2.4.1)
- **Date Manipulation**: `date-fns` (v3.3.0)

---

## 🏗️ 2. Architecture & Data Flow

### Database Architecture
The database consists of two core tables linked by a Foreign Key relation (One-to-Many):

1. **`doctors`**
   - Fields: `id`, `name`, `specialization`, `start_hour`, `end_hour`
2. **`appointments`**
   - Fields: `id`, `doctor_id` (foreign key numeric mapped, cascade delete), `patient_name`, `slot`

### Request Schema & Validation Rules (via Pydantic)
- **Doctors**: Name must be at least 3 characters; Specialization is required; `start_hour` and `end_hour` must be between `0-23`, and `end_hour` must be strictly greater than `start_hour`.
- **Appointments**: Patient name must be at least 2 characters. Handled via DateTime parsing. Business rules inside routes ensure no double booking and hour validations.

### API Endpoints
- `GET /doctors/` - Fetch all doctors
- `POST /doctors/` - Register a doctor
- `GET /doctors/{id}` - Fetch specific doctor config
- `GET /appointments/` - Fetch all appointments
- `POST /appointments/` - Book an appointment
- `DELETE /appointments/{id}` - Cancel an appointment
- `GET /health` and `GET /` - Basic API checks

---

## 🎨 3. Frontend Implementation Details

### State Management
You are using the **React Context API**:
- `AppContext.js`: Handles master data and unified application state.
- `ThemeContext.js`: Manages the UI theming logic state.

### Core Pages (`src/pages/`)
1. **Dashboard** (`/`): The landing view, rendering Recharts data visualization that represents analytical counts such as "appointments per doctor" and top-line metric cards.
2. **Doctors** (`/doctors`): Features a grid displaying doctors, clinical details, client-side search/filter, and a form to add new doctors with inline validation.
3. **Appointments** (`/appointments`): Features a filterable table of appointments (sortable by doctor, patient, slot) with a "Cancel" action button. It includes auto-refresh polling (updating background fetches).

### Core Components & Services
- **`Sidebar.js`**: Provides the UI navigation matrix.
- `services/api.js`, `appointmentService.js`, `doctorService.js`: Act as the abstraction layer separating UI components from direct Axios requests.
- Employs Custom Hooks (`src/hooks/`) like `useDoctors` or `useAppointments` to cleanly query the service APIs.

---

## ✨ 4. Notable Bonus Features In The Project
- **Dark / Light Mode**: Controlled via `ThemeContext` and persisted into the browser's `localStorage`.
- **CORS Permissive**: Backend automatically allows cross-origin requests from both React standard dev ports (`http://localhost:3000`) and Vite dev ports (`http://localhost:5173`).
- **Auto-Polling**: The appointments page auto-fetches data dynamically every 20 seconds without needing a full page refresh.
- **Test Pre-Configurations**: Backend rules contain comprehensive validation tests using `pytest`, while frontend logic can be tested using the react script suite (`jest`/`react-scripts test`).
