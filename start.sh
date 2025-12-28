#!/bin/bash

# Smart Yatra Startup Script
# This script starts the entire Smart Yatra application

echo "╔═══════════════════════════════════════════╗"
echo "║      SMART YATRA - Startup Script        ║"
echo "║   Making Nepal's Transport Smarter 🚌   ║"
echo "╚═══════════════════════════════════════════╝"
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Error: Docker is not running!"
    echo "Please start Docker Desktop and try again."
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Check if docker-compose is available
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Error: docker-compose not found!"
    echo "Please install docker-compose and try again."
    exit 1
fi

echo "✅ docker-compose is available"
echo ""

# Stop any existing containers
echo "🛑 Stopping existing containers..."
docker-compose down

# Start services
echo ""
echo "🚀 Starting Smart Yatra services..."
echo ""
docker-compose up -d

# Wait for services to be ready
echo ""
echo "⏳ Waiting for services to initialize..."
echo "   (This takes about 30-40 seconds for MongoDB replica set)"
echo ""

for i in {1..10}; do
    echo -n "."
    sleep 3
done

echo ""
echo ""

# Check service status
echo "📊 Service Status:"
docker-compose ps

echo ""
echo "╔═══════════════════════════════════════════╗"
echo "║            🎉 READY TO USE! 🎉            ║"
echo "╚═══════════════════════════════════════════╝"
echo ""
echo "🌐 Frontend: http://localhost:5173"
echo "🔧 Backend:  http://localhost:8000"
echo "📊 MongoDB:  localhost:27017"
echo ""
echo "📝 Quick Actions:"
echo "   • Sign up: http://localhost:5173/signup"
echo "   • Login:   http://localhost:5173/login"
echo ""
echo "🔍 View Logs:"
echo "   docker-compose logs -f"
echo ""
echo "🛑 Stop Services:"
echo "   docker-compose down"
echo ""
echo "Happy coding! 🚀"
