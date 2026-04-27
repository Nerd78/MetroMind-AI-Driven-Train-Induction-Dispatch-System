@echo off
echo Starting KMRL Metro Train Management System...
echo.

echo Starting ML Service (FastAPI)...
start "ML Service" cmd /k "cd ml-service && python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

echo Waiting for ML service to start...
timeout /t 5 /nobreak > nul

echo Starting Backend Server (Express + WebSocket)...
start "Backend Server" cmd /k "cd server && npm run dev"

echo Waiting for backend to start...
timeout /t 5 /nobreak > nul

echo Starting Frontend (React + Vite)...
start "Frontend" cmd /k "npm run dev"

echo.
echo All services starting...
echo ML Service: http://localhost:8000
echo Backend API: http://localhost:4000
echo Frontend: http://localhost:5173
echo WebSocket: ws://localhost:4000/ws
echo.
echo Press any key to stop all services...
pause > nul

echo Stopping all services...
taskkill /f /im node.exe > nul 2>&1
taskkill /f /im python.exe > nul 2>&1
echo All services stopped.
