# CDC Database Producer (Node.js)

A Node.js application that generates random database changes to trigger CDC (Change Data Capture) events through Kafka and Debezium.

## Features

- **Random Data Generation**: Creates realistic test data for users, products, and orders
- **Multiple Operations**: Performs INSERT, UPDATE, and DELETE operations
- **Configurable Timing**: Different intervals for different operation types
- **Connection Pooling**: Efficient database connection management
- **Graceful Shutdown**: Proper cleanup on SIGINT/SIGTERM
- **Colored Output**: Beautiful console output with chalk
- **Environment Configuration**: Flexible configuration via environment variables
- **Error Handling**: Robust error handling and logging

## Prerequisites

- Node.js 18.0.0 or later
- MySQL database running (see main project README)
- Debezium connector configured and running

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment (Optional)

```bash
cp env.example .env
# Edit .env file if needed
```

### 3. Run the Producer

```bash
npm start
```

### 4. Development Mode

```bash
npm run dev
```

## Available Scripts

- `npm start` - Run the producer
- `npm run dev` - Run with file watching for development
- `npm test` - Run tests (placeholder)

## Configuration

The producer can be configured via environment variables:

```bash
# Database Configuration
DB_HOST=localhost          # Database host
DB_PORT=3306              # Database port
DB_USER=debezium          # Database username
DB_PASSWORD=dbz           # Database password
DB_NAME=testdb            # Database name
```

Default values are provided if environment variables are not set.

## Operation Types

The producer performs the following operations at different intervals:

### User Operations

- **Insert User**: Every 8 seconds - Creates new users with random data
- **Update User**: Every 10 seconds - Updates user age
- **Delete User**: Every 30 seconds - Deletes users (ID > 4)

### Product Operations

- **Insert Product**: Every 12 seconds - Creates new products with random data

### Order Operations

- **Insert Order**: Every 6 seconds - Creates new orders
- **Update Order**: Every 9 seconds - Updates order status

## Sample Data

### User Names

- Alice Johnson, Bob Smith, Charlie Brown, Diana Prince
- Eve Wilson, Frank Miller, Grace Lee, Henry Davis
- Ivy Chen, Jack Robinson, Kate Williams, Liam O'Connor

### Product Names

- Wireless Headphones, Smart Watch, Tablet, Gaming Mouse
- Bluetooth Speaker, USB Cable, Power Bank, Laptop Stand
- Mechanical Keyboard, Webcam, Monitor Stand, Desk Lamp

### Order Statuses

- pending, processing, shipped, delivered, cancelled

### Product Categories

- Electronics, Accessories, Computing, Office

## Example Output

```
🚀 Starting Database Change Producer (Node.js)...
This will generate random database changes every 5-12 seconds
=====================================

📊 Current Database Stats:
   Users: 4
   Products: 4
   Orders: 4
=====================================

✅ INSERTED new user: Alice Johnson (alice.johnson123@example.com)
🔄 UPDATED user ID 3 age to 42
✅ INSERTED new product: Smart Watch ($299.99)
✅ INSERTED new order: User 2 ordered 3x Wireless Headphones (shipped)
```

## Architecture

The producer uses:

- **mysql2**: High-performance MySQL client with connection pooling
- **chalk**: Terminal string styling for colored output
- **dotenv**: Environment variable management
- **ES Modules**: Modern JavaScript module system

## Database Operations

### Insert User

```sql
INSERT INTO users (name, email, age) VALUES (?, ?, ?)
```

### Update User

```sql
UPDATE users SET age = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
```

### Insert Product

```sql
INSERT INTO products (name, description, price, stock_quantity, category) VALUES (?, ?, ?, ?, ?)
```

### Insert Order

```sql
INSERT INTO orders (user_id, product_name, quantity, price, status) VALUES (?, ?, ?, ?, ?)
```

### Update Order

```sql
UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
```

### Delete User

```sql
DELETE FROM users WHERE id = ?
```

## Error Handling

The producer includes comprehensive error handling:

- Database connection errors
- SQL execution errors
- Uncaught exceptions
- Unhandled promise rejections
- Graceful shutdown on signals

## Performance

- **Connection Pooling**: Reuses database connections efficiently
- **Prepared Statements**: Uses parameterized queries for security and performance
- **Async/Await**: Non-blocking I/O operations
- **Memory Efficient**: Minimal memory footprint

## Troubleshooting

### Common Issues

1. **Database Connection Failed**

   - Ensure MySQL is running on the specified host/port
   - Verify database credentials
   - Check if the database exists

2. **Permission Denied**

   - Ensure the database user has INSERT, UPDATE, DELETE permissions
   - Check if the user can connect from the host

3. **Module Not Found**
   - Run `npm install` to install dependencies
   - Ensure Node.js version is 18.0.0 or later

### Debug Mode

For debugging, you can modify the intervals to be faster:

```javascript
this.intervals.push(
  setInterval(() => this.insertRandomUser(), 1000), // Every 1 second
  setInterval(() => this.updateRandomUser(), 2000) // Every 2 seconds
  // ... other intervals
);
```

## Integration with CDC

This producer works seamlessly with:

- **Debezium MySQL Connector**: Captures database changes
- **Kafka**: Streams the change events
- **Go Consumer**: Processes the CDC events in real-time

The producer generates realistic data changes that trigger CDC events, allowing you to test the complete CDC pipeline.
