@echo off
echo ========================================
echo  Starting Advanced Disease Detection Service
echo  Port: 8003
echo  Dual-Model AI with Multi-Image Support
echo ========================================
echo.

cd /d "%~dp0backend"

echo Activating virtual environment...
call disease_env\Scripts\activate.bat

echo.
echo Starting Advanced Disease Detection API...
echo Service will run on http://localhost:8003
echo.
echo Press Ctrl+C to stop the service
echo ========================================
echo.

python api\advanced_disease_detection_service.py

pause
