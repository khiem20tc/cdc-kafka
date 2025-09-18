import mysql from "mysql2/promise";
import chalk from "chalk";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Database configuration
const DB_CONFIG = {
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "debezium",
  password: process.env.DB_PASSWORD || "dbz",
  database: process.env.DB_NAME || "testdb",
  connectionLimit: 10,
};

// Sample data arrays
const USER_NAMES = [
  "Alice Johnson",
  "Bob Smith",
  "Charlie Brown",
  "Diana Prince",
  "Eve Wilson",
  "Frank Miller",
  "Grace Lee",
  "Henry Davis",
  "Ivy Chen",
  "Jack Robinson",
  "Kate Williams",
  "Liam O'Connor",
];

const PRODUCT_NAMES = [
  "Wireless Headphones",
  "Smart Watch",
  "Tablet",
  "Gaming Mouse",
  "Bluetooth Speaker",
  "USB Cable",
  "Power Bank",
  "Laptop Stand",
  "Mechanical Keyboard",
  "Webcam",
  "Monitor Stand",
  "Desk Lamp",
];

const ORDER_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];
const PRODUCT_CATEGORIES = [
  "Electronics",
  "Accessories",
  "Computing",
  "Office",
];

class DatabaseChangeProducer {
  constructor() {
    this.pool = null;
    this.intervals = [];
    this.isRunning = false;
  }

  async initialize() {
    try {
      this.pool = mysql.createPool(DB_CONFIG);
      console.log(chalk.green("✅ Database connection pool created"));

      // Test connection
      const connection = await this.pool.getConnection();
      await connection.ping();
      connection.release();
      console.log(chalk.green("✅ Database connection verified"));
    } catch (error) {
      console.error(chalk.red("❌ Database connection failed:"), error.message);
      process.exit(1);
    }
  }

  async startProducingChanges() {
    if (this.isRunning) {
      console.log(chalk.yellow("⚠️  Producer is already running"));
      return;
    }

    this.isRunning = true;
    console.log(
      chalk.blue("🚀 Starting Database Change Producer (Node.js)...")
    );
    console.log(
      chalk.blue(
        "This will generate random database changes every 5-12 seconds"
      )
    );
    console.log(chalk.gray("====================================="));

    // Schedule different types of operations
    this.intervals.push(
      setInterval(() => this.insertRandomUser(), 8000), // Every 8 seconds
      setInterval(() => this.updateRandomUser(), 10000), // Every 10 seconds
      setInterval(() => this.insertRandomProduct(), 12000), // Every 12 seconds
      setInterval(() => this.insertRandomOrder(), 6000), // Every 6 seconds
      setInterval(() => this.updateRandomOrder(), 9000), // Every 9 seconds
      setInterval(() => this.deleteRandomUser(), 30000) // Every 30 seconds
    );

    // Setup graceful shutdown
    this.setupGracefulShutdown();
  }

  setupGracefulShutdown() {
    const shutdown = async () => {
      console.log(chalk.yellow("\n🛑 Shutting down producer..."));
      this.isRunning = false;

      // Clear all intervals
      this.intervals.forEach((interval) => clearInterval(interval));
      this.intervals = [];

      // Close database connection
      if (this.pool) {
        await this.pool.end();
        console.log(chalk.green("✅ Database connections closed"));
      }

      console.log(chalk.green("✅ Producer stopped gracefully"));
      process.exit(0);
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  }

  async insertRandomUser() {
    try {
      const name = USER_NAMES[Math.floor(Math.random() * USER_NAMES.length)];
      const email =
        name.toLowerCase().replace(/\s+/g, ".") +
        Math.floor(Math.random() * 1000) +
        "@example.com";
      const age = 18 + Math.floor(Math.random() * 50);

      const [result] = await this.pool.execute(
        "INSERT INTO users (name, email, age) VALUES (?, ?, ?)",
        [name, email, age]
      );

      console.log(chalk.green(`✅ INSERTED new user: ${name} (${email})`));
    } catch (error) {
      console.error(chalk.red("❌ Error inserting user:"), error.message);
    }
  }

  async updateRandomUser() {
    try {
      const userId = 1 + Math.floor(Math.random() * 10);
      const newAge = 18 + Math.floor(Math.random() * 50);

      const [result] = await this.pool.execute(
        "UPDATE users SET age = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [newAge, userId]
      );

      if (result.affectedRows > 0) {
        console.log(
          chalk.yellow(`🔄 UPDATED user ID ${userId} age to ${newAge}`)
        );
      }
    } catch (error) {
      console.error(chalk.red("❌ Error updating user:"), error.message);
    }
  }

  async insertRandomProduct() {
    try {
      const name =
        PRODUCT_NAMES[Math.floor(Math.random() * PRODUCT_NAMES.length)];
      const description = `High-quality ${name.toLowerCase()}`;
      const price = (10 + Math.random() * 500).toFixed(2);
      const stock = Math.floor(Math.random() * 100);
      const category =
        PRODUCT_CATEGORIES[
          Math.floor(Math.random() * PRODUCT_CATEGORIES.length)
        ];

      const [result] = await this.pool.execute(
        "INSERT INTO products (name, description, price, stock_quantity, category) VALUES (?, ?, ?, ?, ?)",
        [name, description, price, stock, category]
      );

      console.log(chalk.green(`✅ INSERTED new product: ${name} ($${price})`));
    } catch (error) {
      console.error(chalk.red("❌ Error inserting product:"), error.message);
    }
  }

  async insertRandomOrder() {
    try {
      const userId = 1 + Math.floor(Math.random() * 10);
      const productName =
        PRODUCT_NAMES[Math.floor(Math.random() * PRODUCT_NAMES.length)];
      const quantity = 1 + Math.floor(Math.random() * 5);
      const price = ((10 + Math.random() * 200) * quantity).toFixed(2);
      const status =
        ORDER_STATUSES[Math.floor(Math.random() * ORDER_STATUSES.length)];

      const [result] = await this.pool.execute(
        "INSERT INTO orders (user_id, product_name, quantity, price, status) VALUES (?, ?, ?, ?, ?)",
        [userId, productName, quantity, price, status]
      );

      console.log(
        chalk.green(
          `✅ INSERTED new order: User ${userId} ordered ${quantity}x ${productName} (${status})`
        )
      );
    } catch (error) {
      console.error(chalk.red("❌ Error inserting order:"), error.message);
    }
  }

  async updateRandomOrder() {
    try {
      const orderId = 1 + Math.floor(Math.random() * 20);
      const newStatus =
        ORDER_STATUSES[Math.floor(Math.random() * ORDER_STATUSES.length)];

      const [result] = await this.pool.execute(
        "UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [newStatus, orderId]
      );

      if (result.affectedRows > 0) {
        console.log(
          chalk.yellow(`🔄 UPDATED order ID ${orderId} status to ${newStatus}`)
        );
      }
    } catch (error) {
      console.error(chalk.red("❌ Error updating order:"), error.message);
    }
  }

  async deleteRandomUser() {
    try {
      // Only delete users with ID > 4 to keep the initial sample data
      const userId = 5 + Math.floor(Math.random() * 10);

      const [result] = await this.pool.execute(
        "DELETE FROM users WHERE id = ?",
        [userId]
      );

      if (result.affectedRows > 0) {
        console.log(chalk.red(`🗑️  DELETED user ID ${userId}`));
      }
    } catch (error) {
      console.error(chalk.red("❌ Error deleting user:"), error.message);
    }
  }

  // Utility method to show current stats
  async showStats() {
    try {
      const [users] = await this.pool.execute(
        "SELECT COUNT(*) as count FROM users"
      );
      const [products] = await this.pool.execute(
        "SELECT COUNT(*) as count FROM products"
      );
      const [orders] = await this.pool.execute(
        "SELECT COUNT(*) as count FROM orders"
      );

      console.log(chalk.cyan("\n📊 Current Database Stats:"));
      console.log(chalk.cyan(`   Users: ${users[0].count}`));
      console.log(chalk.cyan(`   Products: ${products[0].count}`));
      console.log(chalk.cyan(`   Orders: ${orders[0].count}`));
      console.log(chalk.gray("=====================================\n"));
    } catch (error) {
      console.error(chalk.red("❌ Error getting stats:"), error.message);
    }
  }
}

// Main execution
async function main() {
  const producer = new DatabaseChangeProducer();

  try {
    await producer.initialize();
    await producer.showStats();
    await producer.startProducingChanges();

    // Keep the process running
    console.log(chalk.gray("Press Ctrl+C to stop the producer..."));
  } catch (error) {
    console.error(chalk.red("❌ Fatal error:"), error.message);
    process.exit(1);
  }
}

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  console.error(chalk.red("❌ Uncaught Exception:"), error.message);
  process.exit(1);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error(
    chalk.red("❌ Unhandled Rejection at:"),
    promise,
    "reason:",
    reason
  );
  process.exit(1);
});

// Start the application
main();
