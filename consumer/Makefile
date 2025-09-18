# Makefile for CDC Kafka Consumer (Go)

.PHONY: build run clean deps test

# Build the consumer
build:
	@echo "🔨 Building CDC Kafka Consumer..."
	go build -o cdc-consumer main.go

# Run the consumer
run: build
	@echo "🚀 Starting CDC Kafka Consumer..."
	./cdc-consumer

# Install dependencies
deps:
	@echo "📦 Installing dependencies..."
	go mod tidy
	go mod download

# Clean build artifacts
clean:
	@echo "🧹 Cleaning build artifacts..."
	rm -f cdc-consumer

# Run tests
test:
	@echo "🧪 Running tests..."
	go test ./...

# Build for different platforms
build-linux:
	@echo "🐧 Building for Linux..."
	GOOS=linux GOARCH=amd64 go build -o cdc-consumer-linux main.go

build-windows:
	@echo "🪟 Building for Windows..."
	GOOS=windows GOARCH=amd64 go build -o cdc-consumer-windows.exe main.go

build-mac:
	@echo "🍎 Building for macOS..."
	GOOS=darwin GOARCH=amd64 go build -o cdc-consumer-mac main.go

# Build all platforms
build-all: build-linux build-windows build-mac

# Run with live reload (requires air)
dev:
	@echo "🔄 Starting with live reload..."
	air

# Format code
fmt:
	@echo "🎨 Formatting code..."
	go fmt ./...

# Lint code
lint:
	@echo "🔍 Linting code..."
	golangci-lint run

# Help
help:
	@echo "Available commands:"
	@echo "  build      - Build the consumer"
	@echo "  run        - Build and run the consumer"
	@echo "  deps       - Install dependencies"
	@echo "  clean      - Clean build artifacts"
	@echo "  test       - Run tests"
	@echo "  build-all  - Build for all platforms"
	@echo "  dev        - Run with live reload"
	@echo "  fmt        - Format code"
	@echo "  lint       - Lint code"
	@echo "  help       - Show this help"
