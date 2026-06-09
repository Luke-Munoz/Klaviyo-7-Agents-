import sqlite3 from 'sqlite3';
import os from 'os';
import path from 'path';
import fs from 'fs';

const DATABASE_NAME = "agency_state.db";
const CSV_DIR = "google_workspace";
const CSV_PATH = path.join(CSV_DIR, "designated_google_sheet.csv");

function main() {
  console.log(`Initializing database via Node.js: ${DATABASE_NAME}...`);
  
  const db = new sqlite3.Database(DATABASE_NAME, (err) => {
    if (err) {
      console.error("Database connection failed:", err.message);
      process.exit(1);
    }
  });

  db.serialize(() => {
    // 1. Create client_metadata table
    db.run(`
      CREATE TABLE IF NOT EXISTS client_metadata (
        id TEXT PRIMARY KEY,
        klaviyo_account_id TEXT UNIQUE NOT NULL,
        company_name TEXT NOT NULL,
        encrypted_api_key TEXT NOT NULL,
        shopify_shop_name TEXT,
        encrypted_shopify_api_key TEXT,
        shopify_client_id TEXT,
        encrypted_shopify_client_secret TEXT,
        encrypted_shopify_access_token TEXT,
        shopify_expires_at TEXT,
        updated_at TEXT NOT NULL
      );
    `, (err) => {
      if (err) console.error("Error creating client_metadata:", err.message);
    });

    // Safe column additions for existing installations (flattened in serialize to prevent race close conditions)
    db.run("ALTER TABLE client_metadata ADD COLUMN shopify_shop_name TEXT", () => {});
    db.run("ALTER TABLE client_metadata ADD COLUMN encrypted_shopify_api_key TEXT", () => {});
    db.run("ALTER TABLE client_metadata ADD COLUMN shopify_client_id TEXT", () => {});
    db.run("ALTER TABLE client_metadata ADD COLUMN encrypted_shopify_client_secret TEXT", () => {});
    db.run("ALTER TABLE client_metadata ADD COLUMN encrypted_shopify_access_token TEXT", () => {});
    db.run("ALTER TABLE client_metadata ADD COLUMN shopify_expires_at TEXT", () => {});

    // 2. Create historical_agent_actions table
    db.run(`
      CREATE TABLE IF NOT EXISTS historical_agent_actions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client_id TEXT NOT NULL,
        agent_role TEXT NOT NULL,
        action_type TEXT NOT NULL,
        message TEXT NOT NULL,
        details TEXT,
        created_at TEXT NOT NULL
      );
    `, (err) => {
      if (err) console.error("Error creating historical_agent_actions:", err.message);
    });

    // 3. Create webhook_queue table
    db.run(`
      CREATE TABLE IF NOT EXISTS webhook_queue (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        payload TEXT NOT NULL,
        source TEXT NOT NULL,
        priority TEXT DEFAULT 'Low',
        status TEXT DEFAULT 'Pending',
        keywords TEXT,
        created_at TEXT NOT NULL,
        analyzed_at TEXT
      );
    `, (err) => {
      if (err) console.error("Error creating webhook_queue:", err.message);
    });

    // 4. Create brand_guidelines table
    db.run(`
      CREATE TABLE IF NOT EXISTS brand_guidelines (
        client_id TEXT PRIMARY KEY,
        rules_text TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `, (err) => {
      if (err) console.error("Error creating brand_guidelines:", err.message);
    });

    // 5. Create shopify_products table
    db.run(`
      CREATE TABLE IF NOT EXISTS shopify_products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client_id TEXT NOT NULL,
        product_id TEXT UNIQUE,
        title TEXT NOT NULL,
        price REAL NOT NULL,
        description TEXT,
        category TEXT,
        features TEXT,
        updated_at TEXT NOT NULL
      );
    `, (err) => {
      if (err) console.error("Error creating shopify_products:", err.message);
    });

    // 6. Create shopify_orders table
    db.run(`
      CREATE TABLE IF NOT EXISTS shopify_orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client_id TEXT NOT NULL,
        order_id TEXT NOT NULL,
        customer_id TEXT,
        email TEXT,
        total_price REAL NOT NULL,
        created_at TEXT NOT NULL,
        financial_status TEXT,
        UNIQUE(client_id, order_id)
      );
    `, (err) => {
      if (err) console.error("Error creating shopify_orders:", err.message);
    });
  });

  db.close((err) => {
    if (err) {
      console.error("Error closing database:", err.message);
    } else {
      console.log("Database tables initialized successfully via Node.js.");
    }
  });

  // Initialize google_workspace/designated_google_sheet.csv
  console.log(`Initializing local CSV ledger at: ${CSV_PATH}...`);
  if (!fs.existsSync(CSV_DIR)) {
    fs.mkdirSync(CSV_DIR, { recursive: true });
  }

  if (!fs.existsSync(CSV_PATH)) {
    const headers = "Timestamp,Client Name,Agent Role,Action Type,Description,Metadata\n";
    fs.writeFileSync(CSV_PATH, headers, "utf8");
    console.log("CSV ledger initialized with headers.");
  } else {
    console.log("CSV ledger already exists.");
  }
}

main();
