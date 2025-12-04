#!/bin/bash

# Kill any existing processes on ports 3001 and 3002 to ensure clean start
lsof -ti:3001 | xargs kill -9 2>/dev/null
lsof -ti:3002 | xargs kill -9 2>/dev/null

echo "🚀 Starting inZight Full Stack..."
echo "backend: http://localhost:3001"
echo "frontend: http://localhost:3002"

# Start Backend
echo "Starting Backend..."
npm run server &
BACKEND_PID=$!

# Wait a moment for backend to initialize
sleep 2

# Start Frontend
echo "Starting Frontend..."
npm run dev -- -p 3002

# Cleanup on exit
trap "kill $BACKEND_PID" EXIT
