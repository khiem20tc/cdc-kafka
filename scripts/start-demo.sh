#!/bin/bash

echo "🚀 Starting CDC Kafka Demo with Debezium and MySQL"
echo "=================================================="

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Start the infrastructure
echo "📦 Starting Docker containers..."
docker-compose up -d

echo "⏳ Waiting for services to be ready..."
sleep 30

# Check if services are running
echo "🔍 Checking service status..."
docker-compose ps

# Wait for Kafka Connect to be ready
echo "⏳ Waiting for Kafka Connect to be ready..."
until curl -f http://localhost:8083/connectors > /dev/null 2>&1; do
  echo "   Kafka Connect is not ready yet. Waiting..."
  sleep 5
done

echo "✅ Kafka Connect is ready!"

# Register the Debezium connector
echo "🔌 Registering Debezium MySQL connector..."
curl -i -X POST -H "Accept:application/json" -H "Content-Type:application/json" \
  http://localhost:8083/connectors/ \
  -d @debezium-connector-config.json

echo ""
echo "🎉 Setup complete!"
echo ""
echo "📊 Access points:"
echo "   - Kafka UI: http://localhost:8080"
echo "   - Kafka Connect: http://localhost:8083"
echo "   - MySQL: localhost:3306 (user: debezium, password: dbz, database: testdb)"
echo ""
echo "🔧 Next steps:"
echo "   1. Run the consumer: cd consumer && make run"
echo "   2. Run the producer: cd producer && npm install && npm start"
echo ""
echo "📝 Or manually test with MySQL:"
echo "   docker exec -it mysql-cdc mysql -u debezium -pdbz testdb"
