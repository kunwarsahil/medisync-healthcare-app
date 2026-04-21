@echo off
echo ===================================================
echo     Setting up HealthDesk Development Environment
echo ===================================================

echo.
echo [1/4] Setting up Python Virtual Environment...
cd backend
python -m venv venv

echo.
echo [2/4] Installing Backend Dependencies...
call venv\Scripts\activate.bat
python -m pip install --upgrade pip
pip install -r requirements.txt

echo.
echo [3/5] Running Database Migrations...
alembic upgrade head

echo.
echo [4/5] Seeding Demo Data (doctors, patients, appointments)...
python seed_data.py
call deactivate
cd ..

echo.
echo [5/5] Installing Frontend Dependencies...
cd frontend
call npm install
cd ..

echo.
echo ===================================================
echo   Setup Complete! You can now run runapplication.bat
echo.
echo   Demo Accounts:
echo     Admin:        admin@medisync.com / admin123
echo     Demo Patient: alice@example.com    / patient123
echo ===================================================
pause
