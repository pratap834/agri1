@echo off
color 0A
echo.
echo ================================================================================
echo.
echo          ███████╗ █████╗ ██████╗ ███╗   ███╗██╗    ██╗██╗███████╗███████╗
echo          ██╔════╝██╔══██╗██╔══██╗████╗ ████║██║    ██║██║██╔════╝██╔════╝
echo          █████╗  ███████║██████╔╝██╔████╔██║██║ █╗ ██║██║███████╗█████╗  
echo          ██╔══╝  ██╔══██║██╔══██╗██║╚██╔╝██║██║███╗██║██║╚════██║██╔══╝  
echo          ██║     ██║  ██║██║  ██║██║ ╚═╝ ██║╚███╔███╔╝██║███████║███████╗
echo          ╚═╝     ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝     ╚═╝ ╚══╝╚══╝ ╚═╝╚══════╝╚══════╝
echo.
echo                      Agricultural Intelligence Platform
echo                           Smart Farming Solutions
echo.
echo ================================================================================
echo.
cd /d "%~dp0"

echo [INFO] Current Directory: %CD%
echo.
echo ╔════════════════════════════════════════════════════════════════════════════╗
echo ║                          AVAILABLE FEATURES                                ║
echo ╚════════════════════════════════════════════════════════════════════════════╝
echo.
echo   Core ML Features:
echo   ├─ Smart Crop Recommendation      (98.8%% accuracy)
echo   ├─ Fertilizer Optimization         (90.9%% accuracy)
echo   ├─ Yield Prediction                (89.5%% accuracy)
echo   ├─ Disease Detection               (94.3%% accuracy - 38+ diseases)
echo   ├─ Quantum Disease Detection       (4-qubit ^& 8-qubit VQC - NEW!)
echo   └─ Prediction History Tracking     (Monitor plant health over time)
echo.
echo   Market Features:
echo   ├─ Trade Crops                     (Sell your produce)
echo   ├─ Market View                     (Browse available crops)
echo   ├─ Crop Details Page               (View sellers ^& buy directly)
echo   ├─ Buy Crops                       (Purchase from marketplace)
echo   ├─ Selling History                 (Track your earnings)
echo   └─ Equipment Rentals               (Rent ^& list farming equipment - NEW!)
echo.
echo   AI ^& Communication:
echo   ├─ AI-Powered Chatbot              (Gemini 2.0 Flash Exp)
echo   ├─ PDF Report Downloads            (All predictions)
echo   ├─ Email Notifications             (Automated reports)
echo   └─ Real-time Weather Data          (OpenWeather API)
echo.
echo   Additional Features:
echo   ├─ Government Schemes              (Financial assistance)
echo   ├─ User Profile Management         (Farm details tracking)
echo   ├─ Historical Data Analysis        (Track trends ^& improvements)
echo   └─ Clean Project Structure         (Deployment-ready)
echo.
echo ================================================================================
echo.
echo [1/3] Starting Backend API Server (Port 8001)...
echo       └─ Crop, Fertilizer, Yield Predictions
echo       └─ Market Trading APIs
echo       └─ PDF Report Generation
echo       └─ Weather Service
start "FarmWise Backend API - Port 8001" powershell -NoExit -Command "cd '%CD%\backend' ; Write-Host '========================================' -ForegroundColor Green ; Write-Host '  Backend API Server Starting...' -ForegroundColor Green ; Write-Host '  Port: 8001' -ForegroundColor Green ; Write-Host '========================================' -ForegroundColor Green ; Write-Host '' ; Write-Host 'Features Available:' -ForegroundColor Cyan ; Write-Host '  - Crop Recommendation' ; Write-Host '  - Fertilizer Optimization' ; Write-Host '  - Yield Prediction' ; Write-Host '  - Market Trading APIs' ; Write-Host '  - PDF Report Downloads' ; Write-Host '  - Weather Data Service' ; Write-Host '  - Email Notifications' ; Write-Host '' ; python api/api_server_mongodb.py"
timeout /t 6 /nobreak >nul

echo.
echo [2/4] Starting Disease Detection Service (Port 8002)...
echo       └─ CNN-based plant disease identification
echo       └─ PDF Report Generation
start "FarmWise Disease Detection - Port 8002" powershell -NoExit -Command "cd '%CD%\backend' ; Write-Host '========================================' -ForegroundColor Yellow ; Write-Host '  Disease Detection Service Starting...' -ForegroundColor Yellow ; Write-Host '  Port: 8002' -ForegroundColor Yellow ; Write-Host '========================================' -ForegroundColor Yellow ; Write-Host '' ; Write-Host 'Features Available:' -ForegroundColor Cyan ; Write-Host '  - 38+ Plant Diseases Detection' ; Write-Host '  - 94.3%% Accuracy CNN Model' ; Write-Host '  - Image-based Analysis' ; Write-Host '  - Treatment Recommendations' ; Write-Host '  - PDF Report Downloads' ; Write-Host '' ; python api/disease_detection_service.py"
timeout /t 6 /nobreak >nul

echo.
echo %magenta%[3/5] Starting Quantum Disease Detection Service (Port 8003)...%reset%
cd backend
start "Quantum Disease Detection Service" cmd /k "disease_env\Scripts\python.exe api/quantum_disease_detection_service.py"
cd ..

echo.
echo [4/5] Starting Market Rentals Service (Port 8004)...
echo       └─ Equipment rental marketplace
echo       └─ Transaction management
cd backend
start "Market Rentals Service - Port 8004" powershell -NoExit -Command "cd '%CD%' ; Write-Host '========================================' -ForegroundColor Magenta ; Write-Host '  Market Rentals Service Starting...' -ForegroundColor Magenta ; Write-Host '  Port: 8004' -ForegroundColor Magenta ; Write-Host '========================================' -ForegroundColor Magenta ; Write-Host '' ; Write-Host 'Features Available:' -ForegroundColor Cyan ; Write-Host '  - Post Equipment for Rent' ; Write-Host '  - Browse Available Equipment' ; Write-Host '  - Booking System' ; Write-Host '  - Transaction Management' ; Write-Host '  - Admin Dashboard' ; Write-Host '' ; python api/market_rentals_service.py"
cd ..
timeout /t 6 /nobreak >nul

echo.
echo [5/5] Starting Frontend Next.js Server (Port 3000)...
echo       └─ User interface for all features
echo       └─ Clearing Next.js cache...
start "FarmWise Frontend - Port 3000" powershell -NoExit -Command "cd '%CD%\frontend' ; Write-Host '========================================' -ForegroundColor Cyan ; Write-Host '  Frontend Server Starting...' -ForegroundColor Cyan ; Write-Host '  Port: 3000 (or 3001 if busy)' -ForegroundColor Cyan ; Write-Host '========================================' -ForegroundColor Cyan ; Write-Host '' ; Write-Host 'Clearing Next.js cache for fresh start...' -ForegroundColor Yellow ; Remove-Item -Path '.next' -Recurse -Force -ErrorAction SilentlyContinue ; Write-Host 'Cache cleared!' -ForegroundColor Green ; Write-Host '' ; Write-Host 'Features Available:' -ForegroundColor Cyan ; Write-Host '  - Dashboard with Analytics' ; Write-Host '  - ML Prediction Tools' ; Write-Host '  - Crop Marketplace' ; Write-Host '  - Equipment Rentals (NEW!)' ; Write-Host '  - AI Chatbot (Gemini 2.0)' ; Write-Host '  - PDF Report Downloads' ; Write-Host '  - Weather Widget' ; Write-Host '  - Government Schemes' ; Write-Host '  - User Profile' ; Write-Host '' ; npm run dev"
timeout /t 3 /nobreak >nul

echo.
echo ╔════════════════════════════════════════════════════════════════════════════╗
echo ║                        SERVERS INITIALIZATION                              ║
echo ╚════════════════════════════════════════════════════════════════════════════╝
echo.
echo Five PowerShell windows will open:
echo   1. [GREEN]   Backend API Server      (Port 8001)
echo   2. [YELLOW]  Disease Detection       (Port 8002)
echo   3. [MAGENTA] Quantum Detection       (Port 8003)
echo   4. [MAGENTA] Market Rentals          (Port 8004) - NEW!
echo   5. [CYAN]    Frontend Application    (Port 3000)
echo.
echo ────────────────────────────────────────────────────────────────────────────
echo Server URLs:
echo ────────────────────────────────────────────────────────────────────────────
echo   Backend API:          http://localhost:8001
echo   Disease Detection:    http://localhost:8002
echo   Quantum Detection:    http://localhost:8003
echo   Market Rentals:       http://localhost:8004 (Direct access)
echo   Frontend App:         http://localhost:3000
echo   API Documentation:    http://localhost:8001/docs
echo ────────────────────────────────────────────────────────────────────────────
echo.
echo Waiting for servers to initialize...
echo Please allow 10-15 seconds for all services to start...
timeout /t 10 /nobreak >nul

echo.
echo ╔════════════════════════════════════════════════════════════════════════════╗
echo ║                          OPENING BROWSER                                   ║
echo ╚════════════════════════════════════════════════════════════════════════════╝
echo.
echo Launching FarmWise Analytics in your default browser...
start http://localhost:3000

echo.
echo ╔════════════════════════════════════════════════════════════════════════════╗
echo ║                        PROJECT IS NOW RUNNING!                             ║
echo ╚════════════════════════════════════════════════════════════════════════════╝
echo.
echo ┌────────────────────────────────────────────────────────────────────────────┐
echo │  QUICK ACCESS GUIDE:                                                       │
echo ├────────────────────────────────────────────────────────────────────────────┤
echo │                                                                            │
echo │  Core Features:                                                            │
echo │    → Crop Recommendation      : Dashboard → "Plan Crops"                  │
echo │    → Fertilizer Optimization  : Dashboard → "Optimize Nutrition"          │
echo │    → Yield Prediction         : Dashboard → "Forecast Yield"              │
echo │    → Disease Detection        : Dashboard → "Check Plant Health"          │
echo │    → Quantum Detection        : /disease-detection-quantum (direct link)  │
echo │    → Download Reports         : After predictions → "Download PDF"        │
echo │    → Prediction History       : Shown on all prediction pages (NEW!)      │
echo │                                                                            │
echo │  Market Features:                                                          │
echo │    → Trade Crops              : Market → Trade Crops                      │
echo │    → View Market              : Market → Market View                      │
echo │    → Crop Details             : Market View → View Details button         │
echo │    → Buy Crops                : Market → Buy Crops                        │
echo │    → Selling History          : Market → Selling History                  │
echo │    → Equipment Rentals        : Market → Equipment Rentals (NEW!)         │
echo │       • Post Equipment        : /market-rentals/post                      │
echo │       • Browse Rentals        : /market-rentals/browse                    │
echo │       • My Transactions       : /market-rentals/my-transactions           │
echo │       • Admin Dashboard       : /market-rentals/admin                     │
echo │                                                                            │
echo │  Other Features:                                                           │
echo │    → AI Chatbot               : Navigation → AI Chat (Gemini 2.0 Flash)   │
echo │    → Weather Data             : Top-right weather widget                  │
echo │    → Government Schemes       : Navigation → Schemes                      │
echo │    → Profile Management       : Navigation → Profile (MongoDB synced)     │
echo │                                                                            │
echo └────────────────────────────────────────────────────────────────────────────┘
echo.
echo ┌────────────────────────────────────────────────────────────────────────────┐
echo │  TROUBLESHOOTING:                                                          │
echo ├────────────────────────────────────────────────────────────────────────────┤
echo │                                                                            │
echo │  • Port already in use?                                                    │
echo │    → Close existing instances using Task Manager                          │
echo │    → Or run: taskkill /F /IM python.exe /IM node.exe                      │
echo │                                                                            │
echo │  • MongoDB connection error?                                               │
echo │    → Check internet connection                                             │
echo │    → Verify MONGODB_URI in backend\.env                                   │
echo │                                                                            │
echo │  • Market features not working?                                            │
echo │    → Ensure backend server (8001) is running                              │
echo │    → Check PowerShell window for errors                                   │
echo │                                                                            │
echo │  • Chatbot error (Failed to generate response)?                            │
echo │    → Using Gemini 2.0 Flash Exp - fully working!                          │
echo │    → Verify GEMINI_API_KEY in backend\.env                                │
echo │                                                                            │
echo │  • PDF download not working?                                               │
echo │    → Ensure backend servers are running                                   │
echo │    → Make prediction first, then download PDF                             │
echo │                                                                            │
echo │  • Weather not showing?                                                    │
echo │    → Verify OPENWEATHER_API_KEY in backend\.env                           │
echo │                                                                            │
echo │  • Project structure changed?                                              │
echo │    → Cleaned up and organized for deployment                              │
echo │    → All features remain functional                                       │
echo │                                                                            │
echo └────────────────────────────────────────────────────────────────────────────┘
echo.
echo ┌────────────────────────────────────────────────────────────────────────────┐
echo │  TO STOP SERVERS:                                                          │
echo │    1. Close all PowerShell windows                                         │
echo │    2. Or press Ctrl+C in each PowerShell window                            │
echo │    3. Or run STOP_PROJECT.bat                                              │
echo └────────────────────────────────────────────────────────────────────────────┘
echo.
echo ╔════════════════════════════════════════════════════════════════════════════╗
echo ║                     Ready for Agricultural Intelligence!                   ║
echo ║                         Happy Farming! 🌾🚜                                ║
echo ╚════════════════════════════════════════════════════════════════════════════╝
echo.
echo Press any key to close this launcher window...
echo (Closing this will NOT stop the servers)
pause >nul
