#!/bin/bash

echo "🧪 Testing Full CDC Pipeline"
echo "============================"

# Check if services are running
echo "🔍 Checking if services are running..."
if ! curl -f http://localhost:8083/connectors > /dev/null 2>&1; then
    echo "❌ Kafka Connect is not running. Please start the demo first:"
    echo "   ./scripts/start-demo.sh"
    exit 1
fi

echo "✅ Services are running!"

# Check if connector is registered
echo "🔌 Checking Debezium connector status..."
CONNECTOR_STATUS=$(curl -s http://localhost:8083/connectors/mysql-connector/status 2>/dev/null)

if [[ $CONNECTOR_STATUS == *"RUNNING"* ]]; then
    echo "✅ Debezium connector is running"
else
    echo "❌ Debezium connector is not running. Registering..."
    curl -i -X POST -H "Accept:application/json" -H "Content-Type:application/json" \
      http://localhost:8083/connectors/ \
      -d @debezium-connector-config.json
    echo ""
fi

# Check if topics exist
echo "📋 Checking Kafka topics..."
TOPICS=$(docker exec kafka kafka-topics --bootstrap-server localhost:9092 --list 2>/dev/null)

if [[ $TOPICS == *"users"* && $TOPICS == *"orders"* && $TOPICS == *"products"* ]]; then
    echo "✅ CDC topics exist: users, orders, products"
else
    echo "⚠️  CDC topics not found. They will be created when the first database change occurs."
fi

echo ""
echo "🚀 Starting pipeline test..."
echo ""

# Start consumer in background
echo "📥 Starting Go consumer..."
cd consumer
make build > /dev/null 2>&1
./cdc-consumer &
CONSUMER_PID=$!
cd ..

sleep 3

# Start producer
echo "📤 Starting Node.js producer..."
cd producer
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install > /dev/null 2>&1
fi

echo ""
echo "🎬 Pipeline is now running!"
echo "   - Consumer: Processing CDC events (PID: $CONSUMER_PID)"
echo "   - Producer: Generating database changes"
echo ""
echo "📊 Watch the events flow in real-time..."
echo "   Press Ctrl+C to stop the test"
echo ""

# Run producer and handle Ctrl+C
trap 'echo ""; echo "🛑 Stopping test..."; kill $CONSUMER_PID 2>/dev/null; echo "✅ Test stopped"; exit 0' INT

npm start
