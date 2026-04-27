@echo off
REM KMRL Train Flow Logic - Service Startup Script for Windows
REM This script starts all required services for the application

echo 🚀 Starting KMRL Train Flow Logic Services...

REM Check if Python is available
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed or not in PATH
    pause
    exit /b 1
)

REM Check if Node.js is available
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed or not in PATH
    pause
    exit /b 1
)

REM Start ML Service
echo 🤖 Starting ML Service...
cd ml-service

REM Create virtual environment if it doesn't exist
if not exist "venv" (
    echo 📦 Creating Python virtual environment...
    python -m venv venv
)

REM Activate virtual environment and install dependencies
call venv\Scripts\activate.bat
pip install -r requirements.txt

echo 🚀 Starting ML Service on port 8000...
start "ML Service" cmd /k "python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

REM Wait a bit for ML service to start
timeout /t 5 /nobreak >nul

REM Start Backend Server
echo 🔧 Starting Backend Server...
cd ..\server

REM Install dependencies if needed
if not exist "node_modules" (
    echo 📦 Installing server dependencies...
    npm install
)

echo 🚀 Starting Backend Server on port 4000...
start "Backend Server" cmd /k "npm run dev"

REM Wait a bit for server to start
timeout /t 5 /nobreak >nul

REM Start Frontend
echo 🎨 Starting Frontend...
cd ..

REM Install dependencies if needed
if not exist "node_modules" (
    echo 📦 Installing frontend dependencies...
    npm install
)

echo 🚀 Starting Frontend on port 5173...
start "Frontend" cmd /k "npm run dev"

echo.
echo 🎉 All services started successfully!
echo.
echo 📊 Service Status:
echo    🤖 ML Service:     http://localhost:8000
echo    🔧 Backend Server: http://localhost:4000
echo    🎨 Frontend:       http://localhost:5173
echo.
echo 🔍 Test the integration:
echo    python test-integration.py
echo.
echo ⏹️  Close the individual command windows to stop services
echo.
pause
