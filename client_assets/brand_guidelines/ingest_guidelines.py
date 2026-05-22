import os
import sqlite3
import json
from datetime import datetime

DATABASE_PATH = os.path.join("..", "..", "agency_state.db")
# Fallback to current or parent directory check in case it is executed from different workspaces
if not os.path.exists(DATABASE_PATH):
    DATABASE_PATH = "agency_state.db"

def ingest_guideline(client_id, rules_text):
    """
    Ingests brand rules or restrictions directly into the SQLite database.
    """
    try:
        conn = sqlite3.connect(DATABASE_PATH)
        cursor = conn.cursor()
        
        # Verify if tables are initialized
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS brand_guidelines (
            client_id TEXT PRIMARY KEY,
            rules_text TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
        """)
        
        updated_at = datetime.utcnow().isoformat() + "Z"
        
        cursor.execute("""
            INSERT INTO brand_guidelines (client_id, rules_text, updated_at)
            VALUES (?, ?, ?)
            ON CONFLICT(client_id) DO UPDATE SET
                rules_text = excluded.rules_text,
                updated_at = excluded.updated_at
        """, (client_id, rules_text, updated_at))
        
        conn.commit()
        conn.close()
        print(f"SUCCESS: Brand guidelines successfully registered in SQLite for client '{client_id}'.")
        return True
    except Exception as e:
        print(f"ERROR: Failed to write to SQLite brand guidelines table: {e}")
        return False

def main():
    print("=== ASCND DIGITAL: Brand Guidelines Guidelines Loader ===")
    
    # Prompt developer or read from a default client directory structure
    default_rules = (
        "# Brand Voice & Compliance Guidelines\n\n"
        "## Core Brand Directives\n"
        "- Emphasize high-converting, psychological copy hooks.\n"
        "- Maintain an elegant, premium, data-driven brand voice.\n\n"
        "## Forbidden Words & Restricted Copy Sanitization\n"
        "Certain spammy or non-premium words are strictly banned to safeguard deliverability and reputation.\n"
        "The automated validation scanner must intercept these and sanitize them as follows:\n\n"
        "| Banned Word | Premium Replacement Alternative |\n"
        "| :--- | :--- |\n"
        "| cheap | affordable / high-value |\n"
        "| buy | invest / secure |\n"
        "| free gift | complimentary addition |\n"
        "| guarantee | absolute assurance |\n"
        "| spam | high-frequency messaging |\n\n"
        "## Legal & SMS Quiet Hours Rules\n"
        "- All SMS copies must explicitly append: 'Reply STOP to opt out' (case-insensitive verification check).\n"
        "- SMS dispatches are strictly restricted between 9:00 PM and 8:00 AM local time. Quiet hours enforcement will auto-shift schedules to 2:30 PM local standard time."
    )
    
    client_id = input("Enter Klaviyo Account ID or Client Name to ingest (default: 'general'): ").strip()
    if not client_id:
        client_id = "general"
        
    print(f"\nDefault brand rules to ingest:\n{'-'*40}\n{default_rules}\n{'-'*40}")
    confirm = input("Confirm ingestion into SQLite? (y/n): ").strip().lower()
    
    if confirm == 'y':
        ingest_guideline(client_id, default_rules)
    else:
        print("Ingestion cancelled.")

if __name__ == "__main__":
    main()
