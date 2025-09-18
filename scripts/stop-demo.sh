#!/bin/bash

echo "🛑 Stopping CDC Kafka Demo"
echo "=========================="

# Stop all services
echo "📦 Stopping Docker containers..."
docker-compose down

echo "✅ Demo stopped successfully!"
echo ""
echo "💡 To remove all data and start fresh:"
echo "   docker-compose down -v"
