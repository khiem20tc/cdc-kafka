# CDC Kafka Consumer (Go)

A high-performance Kafka consumer written in Go for processing Change Data Capture (CDC) events from Debezium.

## Features

- **Real-time CDC Processing**: Handles INSERT, UPDATE, DELETE, and SNAPSHOT operations
- **Multiple Table Support**: Monitors users, products, and orders tables
- **Structured Event Handling**: Parses and displays CDC events in a readable format
- **Graceful Shutdown**: Handles SIGINT and SIGTERM signals properly
- **Consumer Group Support**: Uses Kafka consumer groups for scalability
- **Type Safety**: Strongly typed Go structs for database records

## Prerequisites

- Go 1.21 or later
- Kafka cluster running (see main project README)
- Debezium connector configured and running

## Quick Start

### 1. Install Dependencies

```bash
make deps
# or
go mod tidy
```

### 2. Run the Consumer

```bash
make run
# or
go run main.go
```

### 3. Build Binary

```bash
make build
# or
go build -o cdc-consumer main.go
```

## Available Commands

```bash
make help
```

- `make build` - Build the consumer binary
- `make run` - Build and run the consumer
- `make deps` - Install dependencies
- `make clean` - Clean build artifacts
- `make test` - Run tests
- `make fmt` - Format code
- `make lint` - Lint code
- `make dev` - Run with live reload (requires air)

## Configuration

The consumer is configured via constants in `main.go`:

```go
const (
    bootstrapServers = "localhost:9092"
    groupID         = "cdc-consumer-group"
)
```

## Event Processing

The consumer processes CDC events with the following structure:

### Event Types

- **c** (Create/Insert): New record inserted
- **u** (Update): Existing record updated
- **d** (Delete): Record deleted
- **r** (Read/Snapshot): Record from initial snapshot

### Supported Tables

- **users**: User information with name, email, age
- **products**: Product catalog with name, price, stock
- **orders**: Order information with user, product, quantity, status

## Example Output

```
=== CDC Event ===
Table: users
Operation: c
Timestamp: 2024-01-15 10:30:45
Partition: 0
Offset: 1234
🟢 INSERT operation detected
New record: {"id":5,"name":"Alice Johnson","email":"alice.johnson123@example.com","age":28}
  👤 User: Alice Johnson (alice.johnson123@example.com) - Age: 28
==================
```

## Development

### Live Reload

Install air for live reloading during development:

```bash
go install github.com/cosmtrek/air@latest
make dev
```

### Testing

```bash
make test
```

### Code Formatting

```bash
make fmt
```

### Linting

```bash
make lint
```

## Architecture

The consumer uses the IBM Sarama library for Kafka integration:

- **Consumer Group**: Ensures load balancing and fault tolerance
- **Message Processing**: Handles CDC events asynchronously
- **Error Handling**: Graceful error handling and logging
- **Signal Handling**: Proper shutdown on SIGINT/SIGTERM

## Dependencies

- `github.com/IBM/sarama` - Kafka client library
- `encoding/json` - JSON processing
- Standard Go libraries for concurrency and signal handling

## Troubleshooting

### Common Issues

1. **Connection Refused**

   - Ensure Kafka is running on localhost:9092
   - Check if the Debezium connector is registered

2. **No Messages**

   - Verify topics exist: `docker exec kafka kafka-topics --bootstrap-server localhost:9092 --list`
   - Check if database changes are being made
   - Ensure consumer group is not already consuming

3. **JSON Parsing Errors**
   - Check if Debezium connector is properly configured
   - Verify the event format matches expected structure

### Debug Mode

Add debug logging by modifying the Sarama configuration:

```go
config := sarama.NewConfig()
config.Consumer.Return.Errors = true
// Add error channel handling
```

## Performance

The Go consumer is optimized for:

- **Low Latency**: Minimal processing overhead
- **High Throughput**: Efficient message processing
- **Memory Efficiency**: Minimal memory allocation
- **Concurrency**: Goroutine-based parallel processing
