@echo off
echo ==========================================
echo   QUICK FIX - Install Missing Packages
echo ==========================================

echo.
echo 🔄 Activating virtual environment...
call .\backend\disease_env\Scripts\activate

echo.
echo 📦 Installing missing packages...

echo Installing google-generativeai...
pip install google-generativeai==0.8.5

echo Installing python-dotenv...
pip install python-dotenv==1.0.1

echo Installing motor (async MongoDB)...
pip install motor==3.7.1

echo.
echo ✅ Installation complete!
echo.
echo 🚀 Starting Quantum Disease Detection Service...
echo.

cd backend\api
python quantum_disease_detection_service.py

pause