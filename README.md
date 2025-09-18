# CDC Kafka with Debezium and MySQL

This project demonstrates a complete Change Data Capture (CDC) setup using Apache Kafka, Debezium, and MySQL. It captures real-time database changes and streams them through Kafka topics.

## Architecture

```
MySQL Database → Debezium Connector → Kafka Topics → Kafka Consumer
```

## Components

- **MySQL 8.0**: Source database with binlog enabled
- **Apache Kafka**: Message streaming platform
- **Debezium**: CDC connector for MySQL
- **Kafka Connect**: Framework for connecting Kafka with external systems
- **Kafka UI**: Web interface for monitoring Kafka
- **Schema Registry**: Manages schemas for Kafka topics
- **Go Consumer**: High-performance Kafka consumer written in Go
- **Node.js Producer**: Database change generator written in Node.js

## Quick Start

### 1. Start the Infrastructure

```bash
# Start all services
docker-compose up -d

# Wait for services to be ready (about 2-3 minutes)
docker-compose logs -f
```

### 2. Register Debezium Connector

```bash
# Run the setup script
./scripts/setup-connector.sh
```

### 3. Run the Consumer

```bash
# Build and run the Kafka consumer (Go version)
cd consumer
make deps
make run

# Or manually:
go mod tidy
go run main.go
```

### 4. Generate Database Changes

```bash
# Run the database change producer (Node.js version)
cd producer
npm install
npm start

# Or for development with file watching:
npm run dev
```

## Services and Ports

| Service         | Port | Description                  |
| --------------- | ---- | ---------------------------- |
| MySQL           | 3306 | Database server              |
| Kafka           | 9092 | Kafka broker                 |
| Kafka Connect   | 8083 | Debezium connector REST API  |
| Kafka UI        | 8080 | Web interface for monitoring |
| Schema Registry | 8081 | Schema management            |

## Database Schema

The setup includes three main tables:

### Users Table

```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    age INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Products Table

```sql
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    stock_quantity INT DEFAULT 0,
    category VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Orders Table

```sql
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_name VARCHAR(100) NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

## CDC Event Structure

Debezium captures database changes and creates events with the following structure:

```json
{
  "schema": { ... },
  "payload": {
    "before": { ... },     // Previous state (for updates/deletes)
    "after": { ... },      // New state (for inserts/updates)
    "source": {
      "version": "1.9.7.Final",
      "connector": "mysql",
      "name": "mysql-server",
      "ts_ms": 1640995200000,
      "snapshot": "false",
      "db": "testdb",
      "sequence": null,
      "table": "users",
      "server_id": 1,
      "gtid": null,
      "file": "mysql-bin.000001",
      "pos": 1234,
      "row": 0,
      "thread": 1,
      "query": null
    },
    "op": "c",             // Operation: c=create, u=update, d=delete, r=read
    "ts_ms": 1640995200000,
    "transaction": null
  }
}
```

## Monitoring

### Kafka UI

Access Kafka UI at http://localhost:8080 to:

- View topics and messages
- Monitor consumer groups
- Check connector status
- Browse schemas

### Connector Status

Check connector status:

```bash
curl http://localhost:8083/connectors/mysql-connector/status
```

### View Topics

```bash
# List all topics
docker exec kafka kafka-topics --bootstrap-server localhost:9092 --list

# View messages in a topic
docker exec kafka kafka-console-consumer --bootstrap-server localhost:9092 --topic users --from-beginning
```

## Manual Database Operations

You can also manually perform database operations to see CDC events:

```bash
# Connect to MySQL
docker exec -it mysql-cdc mysql -u debezium -pdbz testdb

# Insert a new user
INSERT INTO users (name, email, age) VALUES ('Test User', 'test@example.com', 25);

# Update a user
UPDATE users SET age = 30 WHERE email = 'test@example.com';

# Delete a user
DELETE FROM users WHERE email = 'test@example.com';
```

## Troubleshooting

### Common Issues

1. **Connector fails to start**

   - Check MySQL binlog is enabled
   - Verify database user has proper permissions
   - Ensure Kafka Connect is running

2. **No CDC events**

   - Verify connector is registered and running
   - Check if database changes are being made
   - Ensure consumer is subscribed to correct topics

3. **Connection refused**
   - Wait for all services to start completely
   - Check Docker containers are running: `docker-compose ps`

### Logs

```bash
# View all logs
docker-compose logs

# View specific service logs
docker-compose logs kafka-connect
docker-compose logs mysql
```

## Cleanup

```bash
# Stop all services
docker-compose down

# Remove volumes (WARNING: This will delete all data)
docker-compose down -v
```

## Full Pipeline Test

Test the complete CDC pipeline with a single command:

```bash
./scripts/test-full-pipeline.sh
```

This script will:

- Verify all services are running
- Start the Go consumer
- Start the Node.js producer
- Show real-time CDC events flowing through the pipeline

## Next Steps

- Add more complex data transformations
- Implement event filtering
- Add error handling and retry logic
- Scale with multiple Kafka partitions
- Add monitoring and alerting
- Implement event sourcing patterns
