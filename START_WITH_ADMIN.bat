@echo off
echo.
echo ====================================
echo   STARTING FARMWISE APPLICATION
echo ====================================
echo.

echo [1/3] Starting MongoDB...
net start MongoDB 2>nul
if %errorlevel% neq 0 (
    echo MongoDB might already be running or needs to be installed
)
timeout /t 2 /nobreak > nul

echo.
echo [2/3] Starting Backend Server...
start "FarmWise Backend" cmd /k "cd backend && .\disease_env\Scripts\activate && python api\api_server_mongodb.py"
timeout /t 3 /nobreak > nul

echo.
echo [3/3] Starting Frontend Server...
start "FarmWise Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ====================================
echo   ALL SERVICES STARTED!
echo ====================================
echo.
echo Backend:  http://localhost:8001
echo Frontend: http://localhost:3000
echo.
echo Admin Email Login:
echo   1. Go to: http://localhost:3000
echo   2. Click "Farmer Login"
echo   3. Sign in with: pratapsubramani@gmail.com
echo   4. Auto-redirect to admin dashboard!
echo.
echo Press Ctrl+C in each window to stop services
echo.
pause
