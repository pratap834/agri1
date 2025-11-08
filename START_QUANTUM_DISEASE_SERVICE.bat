@echo off
echo ========================================
echo  Starting Quantum Disease Detection Service
echo  Port: 8003
echo  Hybrid Quantum-Classical CNN
echo  Models: 4-qubit VQC + 8-qubit VQC
echo ========================================
echo.

cd /d "%~dp0backend"

echo.
echo Starting Quantum Disease Detection API...
echo Service will run on http://localhost:8003
echo.
echo Press Ctrl+C to stop the service
echo ========================================
echo.

disease_env\Scripts\python.exe api\quantum_disease_detection_service.py

pause
