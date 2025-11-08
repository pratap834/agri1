@echo off
color 0C
echo.
echo ════════════════════════════════════════════════════════════════════════════
echo.
echo                   STOPPING FARMWISE AGRICULTURAL AI
echo                     Shutting Down All Services...
echo.
echo ════════════════════════════════════════════════════════════════════════════
echo.

REM Kill processes on port 8001 (Backend API)
echo [1/6] Stopping Backend API Server (Port 8001)...
echo       └─ Terminating ML prediction services
echo       └─ Closing market trading APIs
echo       └─ Shutting down weather service
powershell -Command "$conn = Get-NetTCPConnection -LocalPort 8001 -ErrorAction SilentlyContinue; if($conn) { $conn | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue } ; Write-Host '       ✓ Backend API stopped' -ForegroundColor Green } else { Write-Host '       • Backend API not running' -ForegroundColor Yellow }"
timeout /t 1 /nobreak >nul

REM Kill processes on port 8002 (Disease Detection)
echo.
echo [2/7] Stopping Disease Detection Service (Port 8002)...
echo       └─ Terminating CNN disease detection
powershell -Command "$conn = Get-NetTCPConnection -LocalPort 8002 -ErrorAction SilentlyContinue; if($conn) { $conn | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue } ; Write-Host '       ✓ Disease Detection stopped' -ForegroundColor Green } else { Write-Host '       • Disease Detection not running' -ForegroundColor Yellow }"
timeout /t 1 /nobreak >nul

REM Kill processes on port 8003 (Quantum Disease Detection)
echo.
echo [3/8] Stopping Quantum Disease Detection Service (Port 8003)...
echo       └─ Terminating Quantum VQC models
powershell -Command "$conn = Get-NetTCPConnection -LocalPort 8003 -ErrorAction SilentlyContinue; if($conn) { $conn | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue } ; Write-Host '       ✓ Quantum Disease Detection stopped' -ForegroundColor Green } else { Write-Host '       • Quantum Disease Detection not running' -ForegroundColor Yellow }"
timeout /t 1 /nobreak >nul

REM Kill processes on port 8004 (Market Rentals)
echo.
echo [4/8] Stopping Market Rentals Service (Port 8004)...
echo       └─ Terminating Equipment Rental APIs
powershell -Command "$conn = Get-NetTCPConnection -LocalPort 8004 -ErrorAction SilentlyContinue; if($conn) { $conn | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue } ; Write-Host '       ✓ Market Rentals stopped' -ForegroundColor Green } else { Write-Host '       • Market Rentals not running' -ForegroundColor Yellow }"
timeout /t 1 /nobreak >nul

REM Kill processes on port 3000 (Frontend)
echo.
echo [5/8] Stopping Frontend Application (Port 3000)...
echo       └─ Closing Next.js development server
powershell -Command "$conn = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue; if($conn) { $conn | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue } ; Write-Host '       ✓ Frontend (3000) stopped' -ForegroundColor Green } else { Write-Host '       • Frontend (3000) not running' -ForegroundColor Yellow }"
timeout /t 1 /nobreak >nul

REM Kill processes on port 3001 (Frontend alternate)
echo.
echo [6/8] Checking Alternate Frontend Port (3001)...
powershell -Command "$conn = Get-NetTCPConnection -LocalPort 3001 -ErrorAction SilentlyContinue; if($conn) { $conn | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue } ; Write-Host '       ✓ Frontend (3001) stopped' -ForegroundColor Green } else { Write-Host '       • Frontend (3001) not running' -ForegroundColor Yellow }"
timeout /t 1 /nobreak >nul

REM Kill any remaining node processes (for frontend)
echo.
echo [7/8] Cleaning Up Node.js Processes...
echo       └─ Terminating any remaining Node instances
taskkill /F /IM node.exe >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo       ✓ Node.js processes terminated
) else (
    echo       • No Node.js processes found
)
timeout /t 1 /nobreak >nul

REM Kill any remaining python API server processes
echo.
echo [8/8] Cleaning Up Python API Processes...
echo       └─ Terminating backend service processes
powershell -Command "Get-Process python -ErrorAction SilentlyContinue | Where-Object {$_.CommandLine -like '*api_server_mongodb*' -or $_.CommandLine -like '*disease_detection_service*' -or $_.CommandLine -like '*quantum_disease_detection_service*' -or $_.CommandLine -like '*market_rentals_service*'} | Stop-Process -Force -ErrorAction SilentlyContinue ; if($?) { Write-Host '       ✓ Python API processes terminated' -ForegroundColor Green } else { Write-Host '       • No Python API processes found' -ForegroundColor Yellow }"
timeout /t 1 /nobreak >nul

echo.
echo ════════════════════════════════════════════════════════════════════════════
echo.
echo                  ✓ ALL SERVERS STOPPED SUCCESSFULLY!
echo.
echo ════════════════════════════════════════════════════════════════════════════
echo.
echo Services Terminated:
echo   ✓ Backend API Server (Port 8001)
echo   ✓ Disease Detection Service (Port 8002)
echo   ✓ Quantum Disease Detection Service (Port 8003)
echo   ✓ Market Rentals Service (Port 8004)
echo   ✓ Frontend Application (Port 3000/3001)
echo   ✓ All Node.js processes
echo   ✓ All Python API processes
echo.
echo ────────────────────────────────────────────────────────────────────────────
echo.
echo You can now:
echo   → Run START_PROJECT.bat to restart all services
echo   → Close this window
echo.
echo ════════════════════════════════════════════════════════════════════════════
echo.
pause
