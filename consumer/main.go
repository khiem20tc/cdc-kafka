package main

import (
	"encoding/json"
	"fmt"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/IBM/sarama"
)

const (
	bootstrapServers = "localhost:9092"
	groupID          = "cdc-consumer-group"
)

// CDCEvent represents the structure of a CDC event from Debezium
type CDCEvent struct {
	Schema  json.RawMessage `json:"schema"`
	Payload CDCPayload      `json:"payload"`
}

type CDCPayload struct {
	Before      json.RawMessage `json:"before"`
	After       json.RawMessage `json:"after"`
	Source      CDCSource       `json:"source"`
	Op          string          `json:"op"`
	TsMs        int64           `json:"ts_ms"`
	Transaction json.RawMessage `json:"transaction"`
}

type CDCSource struct {
	Version   string `json:"version"`
	Connector string `json:"connector"`
	Name      string `json:"name"`
	TsMs      int64  `json:"ts_ms"`
	Snapshot  string `json:"snapshot"`
	DB        string `json:"db"`
	Sequence  string `json:"sequence"`
	Table     string `json:"table"`
	ServerID  int    `json:"server_id"`
	GTID      string `json:"gtid"`
	File      string `json:"file"`
	Pos       int    `json:"pos"`
	Row       int    `json:"row"`
	Thread    int    `json:"thread"`
	Query     string `json:"query"`
}

// User represents the users table structure
type User struct {
	ID        int    `json:"id"`
	Name      string `json:"name"`
	Email     string `json:"email"`
	Age       int    `json:"age"`
	CreatedAt string `json:"created_at"`
	UpdatedAt string `json:"updated_at"`
}

// Product represents the products table structure
type Product struct {
	ID            int     `json:"id"`
	Name          string  `json:"name"`
	Description   string  `json:"description"`
	Price         float64 `json:"price"`
	StockQuantity int     `json:"stock_quantity"`
	Category      string  `json:"category"`
	CreatedAt     string  `json:"created_at"`
	UpdatedAt     string  `json:"updated_at"`
}

// Order represents the orders table structure
type Order struct {
	ID          int     `json:"id"`
	UserID      int     `json:"user_id"`
	ProductName string  `json:"product_name"`
	Quantity    int     `json:"quantity"`
	Price       float64 `json:"price"`
	Status      string  `json:"status"`
	CreatedAt   string  `json:"created_at"`
	UpdatedAt   string  `json:"updated_at"`
}

func main() {
	// Create consumer configuration
	config := sarama.NewConfig()
	config.Consumer.Group.Rebalance.Strategy = sarama.BalanceStrategyRoundRobin
	config.Consumer.Offsets.Initial = sarama.OffsetOldest
	config.Consumer.Group.Session.Timeout = 20 * time.Second
	config.Consumer.Group.Heartbeat.Interval = 3 * time.Second

	// Create consumer group
	consumer, err := sarama.NewConsumerGroup([]string{bootstrapServers}, groupID, config)
	if err != nil {
		log.Fatalf("Error creating consumer group: %v", err)
	}
	defer consumer.Close()

	// Create consumer handler
	handler := &ConsumerGroupHandler{}

	// Set up signal handling for graceful shutdown
	sigChan := make(chan os.Signal, 1)
	signal.Notify(sigChan, syscall.SIGINT, syscall.SIGTERM)

	fmt.Println("🚀 CDC Kafka Consumer started (Go version)")
	fmt.Println("Listening for changes...")
	fmt.Println("Topics: users, orders, products")
	fmt.Println("=====================================")

	// Start consuming in a goroutine
	go func() {
		for {
			select {
			case <-sigChan:
				fmt.Println("\n🛑 Shutting down consumer...")
				return
			default:
				err := consumer.Consume([]string{"users", "orders", "products"}, handler)
				if err != nil {
					log.Printf("Error from consumer: %v", err)
				}
			}
		}
	}()

	// Wait for shutdown signal
	<-sigChan
	fmt.Println("✅ Consumer stopped gracefully")
}

// ConsumerGroupHandler implements sarama.ConsumerGroupHandler
type ConsumerGroupHandler struct{}

// Setup is run at the beginning of a new session, before ConsumeClaim
func (h *ConsumerGroupHandler) Setup(sarama.ConsumerGroupSession) error {
	return nil
}

// Cleanup is run at the end of a session, once all ConsumeClaim goroutines have exited
func (h *ConsumerGroupHandler) Cleanup(sarama.ConsumerGroupSession) error {
	return nil
}

// ConsumeClaim must start a consumer loop of ConsumerGroupClaim's Messages()
func (h *ConsumerGroupHandler) ConsumeClaim(session sarama.ConsumerGroupSession, claim sarama.ConsumerGroupClaim) error {
	for {
		select {
		case message := <-claim.Messages():
			if message == nil {
				return nil
			}
			h.processCDCEvent(message)
			session.MarkMessage(message, "")

		case <-session.Context().Done():
			return nil
		}
	}
}

func (h *ConsumerGroupHandler) processCDCEvent(message *sarama.ConsumerMessage) {
	var event CDCEvent
	if err := json.Unmarshal(message.Value, &event); err != nil {
		log.Printf("Error unmarshaling CDC event: %v", err)
		return
	}

	table := message.Topic
	operation := event.Payload.Op
	timestamp := time.Unix(event.Payload.TsMs/1000, 0)

	fmt.Printf("\n=== CDC Event ===\n")
	fmt.Printf("Table: %s\n", table)
	fmt.Printf("Operation: %s\n", operation)
	fmt.Printf("Timestamp: %s\n", timestamp.Format("2006-01-02 15:04:05"))
	fmt.Printf("Partition: %d\n", message.Partition)
	fmt.Printf("Offset: %d\n", message.Offset)

	switch operation {
	case "c": // Create/Insert
		h.handleInsert(&event, table)
	case "u": // Update
		h.handleUpdate(&event, table)
	case "d": // Delete
		h.handleDelete(&event, table)
	case "r": // Read (snapshot)
		h.handleSnapshot(&event, table)
	default:
		fmt.Printf("Unknown operation: %s\n", operation)
	}

	fmt.Printf("==================\n\n")
}

func (h *ConsumerGroupHandler) handleInsert(event *CDCEvent, table string) {
	fmt.Println("🟢 INSERT operation detected")
	if event.Payload.After != nil {
		fmt.Printf("New record: %s\n", string(event.Payload.After))
		h.printFormattedRecord(event.Payload.After, table)
	}
}

func (h *ConsumerGroupHandler) handleUpdate(event *CDCEvent, table string) {
	fmt.Println("🟡 UPDATE operation detected")
	if event.Payload.Before != nil {
		fmt.Printf("Before: %s\n", string(event.Payload.Before))
		h.printFormattedRecord(event.Payload.Before, table)
	}
	if event.Payload.After != nil {
		fmt.Printf("After: %s\n", string(event.Payload.After))
		h.printFormattedRecord(event.Payload.After, table)
	}
}

func (h *ConsumerGroupHandler) handleDelete(event *CDCEvent, table string) {
	fmt.Println("🔴 DELETE operation detected")
	if event.Payload.Before != nil {
		fmt.Printf("Deleted record: %s\n", string(event.Payload.Before))
		h.printFormattedRecord(event.Payload.Before, table)
	}
}

func (h *ConsumerGroupHandler) handleSnapshot(event *CDCEvent, table string) {
	fmt.Println("📸 SNAPSHOT operation detected")
	if event.Payload.After != nil {
		fmt.Printf("Snapshot record: %s\n", string(event.Payload.After))
		h.printFormattedRecord(event.Payload.After, table)
	}
}

func (h *ConsumerGroupHandler) printFormattedRecord(data json.RawMessage, table string) {
	switch table {
	case "users":
		var user User
		if err := json.Unmarshal(data, &user); err == nil {
			fmt.Printf("  👤 User: %s (%s) - Age: %d\n", user.Name, user.Email, user.Age)
		}
	case "products":
		var product Product
		if err := json.Unmarshal(data, &product); err == nil {
			fmt.Printf("  📦 Product: %s - $%.2f (Stock: %d)\n", product.Name, product.Price, product.StockQuantity)
		}
	case "orders":
		var order Order
		if err := json.Unmarshal(data, &order); err == nil {
			fmt.Printf("  🛒 Order: User %d ordered %dx %s - $%.2f (%s)\n",
				order.UserID, order.Quantity, order.ProductName, order.Price, order.Status)
		}
	}
}
