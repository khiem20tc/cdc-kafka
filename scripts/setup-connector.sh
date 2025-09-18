#!/bin/bash

# Wait for Kafka Connect to be ready
echo "Waiting for Kafka Connect to be ready..."
until curl -f http://localhost:8083/connectors; do
  echo "Kafka Connect is not ready yet. Waiting..."
  sleep 5
done

echo "Kafka Connect is ready!"

# Register the Debezium MySQL connector
echo "Registering Debezium MySQL connector..."
curl -i -X POST -H "Accept:application/json" -H "Content-Type:application/json" \
  http://localhost:8083/connectors/ \
  -d @../debezium-connector-config.json

echo ""
echo "Connector registered successfully!"
echo "You can check the connector status at: http://localhost:8083/connectors/mysql-connector/status"
echo "You can view topics in Kafka UI at: http://localhost:8080"
