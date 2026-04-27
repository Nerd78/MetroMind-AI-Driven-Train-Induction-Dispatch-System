@echo off
REM KMRL Train Flow Logic - Simple Startup Script for Windows
REM This script starts only the backend server and frontend (no separate ML service)

echo 🚀 Starting KMRL Train Flow Logic (Simple Mode)...

REM Check if Node.js is available
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed or not in PATH
    pause
    exit /b 1
)

REM Start Backend Server (includes data processing)
echo 🔧 Starting Backend Server with Data Processing...
cd server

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
echo 🎉 Services started successfully!
echo.
echo 📊 Service Status:
echo    🔧 Backend Server: http://localhost:4000 (includes data processing)
echo    🎨 Frontend:       http://localhost:5173
echo.
echo 📁 Data Source: ml-service/app/TargetOP_Updated.csv
echo.
echo ⏹️  Close the command windows to stop services
echo.
pause
