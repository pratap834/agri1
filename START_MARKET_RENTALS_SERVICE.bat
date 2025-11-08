@echo off
echo ========================================
echo  MARKET RENTALS SERVICE LAUNCHER
echo  Equipment Rental Management System
echo ========================================
echo.

cd backend
call disease_env\Scripts\activate.bat

echo Starting Market Rentals Service on port 8004...
echo.

python api/market_rentals_service.py

pause
