#!/bin/bash

# KMRL Train Flow Logic - Service Startup Script
# This script starts all required services for the application

echo "🚀 Starting KMRL Train Flow Logic Services..."

# Function to check if a port is in use
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null ; then
        echo "⚠️  Port $port is already in use"
        return 1
    else
        echo "✅ Port $port is available"
        return 0
    fi
}

# Function to wait for a service to be ready
wait_for_service() {
    local url=$1
    local service_name=$2
    local max_attempts=30
    local attempt=1
    
    echo "⏳ Waiting for $service_name to be ready..."
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s "$url" > /dev/null 2>&1; then
            echo "✅ $service_name is ready!"
            return 0
        fi
        
        echo "   Attempt $attempt/$max_attempts - waiting..."
        sleep 2
        attempt=$((attempt + 1))
    done
    
    echo "❌ $service_name failed to start within timeout"
    return 1
}

# Check if required ports are available
echo "🔍 Checking port availability..."
check_port 8000 || exit 1
check_port 4000 || exit 1
check_port 5173 || exit 1

# Start ML Service
echo "🤖 Starting ML Service..."
cd ml-service
if [ ! -d "venv" ]; then
    echo "📦 Creating Python virtual environment..."
    python3 -m venv venv
fi

source venv/bin/activate
pip install -r requirements.txt

echo "🚀 Starting ML Service on port 8000..."
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload &
ML_PID=$!

# Wait for ML service to be ready
wait_for_service "http://localhost:8000/health" "ML Service" || {
    echo "❌ ML Service failed to start"
    kill $ML_PID 2>/dev/null
    exit 1
}

# Start Backend Server
echo "🔧 Starting Backend Server..."
cd ../server
if [ ! -d "node_modules" ]; then
    echo "📦 Installing server dependencies..."
    npm install
fi

echo "🚀 Starting Backend Server on port 4000..."
npm run dev &
SERVER_PID=$!

# Wait for server to be ready
wait_for_service "http://localhost:4000/health" "Backend Server" || {
    echo "❌ Backend Server failed to start"
    kill $ML_PID $SERVER_PID 2>/dev/null
    exit 1
}

# Start Frontend
echo "🎨 Starting Frontend..."
cd ..
if [ ! -d "node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    npm install
fi

echo "🚀 Starting Frontend on port 5173..."
npm run dev &
FRONTEND_PID=$!

# Wait for frontend to be ready
wait_for_service "http://localhost:5173" "Frontend" || {
    echo "❌ Frontend failed to start"
    kill $ML_PID $SERVER_PID $FRONTEND_PID 2>/dev/null
    exit 1
}

echo ""
echo "🎉 All services started successfully!"
echo ""
echo "📊 Service Status:"
echo "   🤖 ML Service:     http://localhost:8000"
echo "   🔧 Backend Server: http://localhost:4000"
echo "   🎨 Frontend:       http://localhost:5173"
echo ""
echo "🔍 Test the integration:"
echo "   python3 test-integration.py"
echo ""
echo "⏹️  To stop all services, press Ctrl+C"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping all services..."
    kill $ML_PID $SERVER_PID $FRONTEND_PID 2>/dev/null
    echo "✅ All services stopped"
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Keep script running
wait

