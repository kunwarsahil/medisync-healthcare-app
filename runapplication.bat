@echo off
echo ===================================================
echo     Starting MediSync Healthcare Application
echo ===================================================

echo.
echo Starting Backend Server (Port 8000)...
start "MediSync Backend" cmd /k "cd backend && call venv\Scripts\activate.bat && color 0A && echo Starting FastAPI Backend on Port 8000... && uvicorn app.main:app --reload"

echo Starting Frontend Server (Port 3000)...
start "MediSync Frontend" cmd /k "cd frontend && color 0B && echo Starting React Frontend... && npm start"

echo.
echo MediSync servers are now starting in separate terminal windows.
echo - Backend API:  http://localhost:8000
echo - API Docs:     http://localhost:8000/docs
echo - Frontend UI:  http://localhost:3000
echo.
echo To close them, switch to their respective windows and press Ctrl+C, or close the windows.
pause
