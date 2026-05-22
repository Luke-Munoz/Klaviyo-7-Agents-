import sqlite3
import os
import csv
from datetime import datetime

DATABASE_NAME = "agency_state.db"
CSV_DIR = "google_workspace"
CSV_PATH = os.path.join(CSV_DIR, "designated_google_sheet.csv")

def main():
    print(f"Initializing database: {DATABASE_NAME}...")
    
    # Establish connection
    conn = sqlite3.connect(DATABASE_NAME)
    cursor = conn.cursor()
    
    # 1. Create client_metadata table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS client_metadata (
        id TEXT PRIMARY KEY,
        klaviyo_account_id TEXT UNIQUE NOT NULL,
        company_name TEXT NOT NULL,
        encrypted_api_key TEXT NOT NULL,
        updated_at TEXT NOT NULL
    );
    """)
    
    # 2. Create historical_agent_actions table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS historical_agent_actions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client_id TEXT NOT NULL,
        agent_role TEXT NOT NULL,
        action_type TEXT NOT NULL,
        message TEXT NOT NULL,
        details TEXT,
        created_at TEXT NOT NULL
    );
    """)
    
    # 3. Create webhook_queue table
    cursor.execute("""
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
    """)
    
    # 4. Create brand_guidelines table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS brand_guidelines (
        client_id TEXT PRIMARY KEY,
        rules_text TEXT NOT NULL,
        updated_at TEXT NOT NULL
    );
    """)
    
    conn.commit()
    conn.close()
    print("Database tables initialized successfully.")
    
    # Initialize google_workspace/designated_google_sheet.csv
    print(f"Initializing local CSV ledger at: {CSV_PATH}...")
    os.makedirs(CSV_DIR, exist_ok=True)
    
    # If file doesn't exist, write headers
    if not os.path.exists(CSV_PATH):
        with open(CSV_PATH, mode='w', newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            writer.writerow(["Timestamp", "Client Name", "Agent Role", "Action Type", "Description", "Metadata"])
        print(f"CSV ledger initialized with headers.")
    else:
        print(f"CSV ledger already exists.")

if __name__ == "__main__":
    main()
