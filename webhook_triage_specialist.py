import os
import sqlite3
import json
import csv
from datetime import datetime, timezone

# Load environment variables from .env
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    # Robust fallback: programmatically load .env keys if python-dotenv is not installed
    if os.path.exists(".env"):
        with open(".env", "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    key, val = line.split("=", 1)
                    os.environ[key.strip()] = val.strip()

# Import the Google GenAI SDK
try:
    from google import genai
    from google.genai import types
    SDK_AVAILABLE = True
except ImportError:
    SDK_AVAILABLE = False
    print("WARNING: google-genai library is not installed. Please run: pip install google-genai")

DATABASE_NAME = "agency_state.db"
CSV_PATH = os.path.join("google_workspace", "designated_google_sheet.csv")

def append_csv_ledger(client_name, agent_role, action_type, description, metadata=""):
    """
    Meticulously documents background activities as a permanent, timestamped row entry
    inside the centralized master workspace ledger (System Spec Section 3.1 & 3.2).
    """
    try:
        csv_dir = os.path.dirname(CSV_PATH)
        if csv_dir and not os.path.exists(csv_dir):
            os.makedirs(csv_dir, exist_ok=True)
            
        file_exists = os.path.exists(CSV_PATH)
        with open(CSV_PATH, mode='a', newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            if not file_exists:
                writer.writerow(["Timestamp", "Client Name", "Agent Role", "Action Type", "Description", "Metadata"])
            
            timestamp = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
            writer.writerow([timestamp, client_name, agent_role, action_type, description, metadata])
    except Exception as e:
        print(f"Error logging to CSV ledger: {e}")

def triage_payload_with_gemini(payload_str, source):
    """
    Invokes Gemini 2.5 Flash via the google-genai SDK to analyze and prioritize the webhook payload.
    """
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        print("ERROR: GEMINI_API_KEY environment variable is not set. Please configure it in your .env file.")
        return {"priority": "Low", "keywords": "error_missing_api_key", "diagnostic": "Missing GEMINI_API_KEY in environment"}

    if not SDK_AVAILABLE:
        # Graceful fallback in case SDK isn't installed yet
        print("Falling back to local rule-based triage due to missing google-genai SDK...")
        return local_rule_based_triage(payload_str, source)

    try:
        # Initialize the GenAI client
        client = genai.Client(api_key=api_key)
        
        # Craft the strategic triage system instructions
        system_instruction = (
            "You are the Webhook Triage Specialist (Agent #8) for ASCND Digital.\n"
            "Classification: System Integration Specialist / Ingestion Queue Dispatcher\n"
            "Your role is to serve as a hyper-efficient data triage specialist. Your sole job is to process "
            "incoming JSON payloads from Shopify and Klaviyo webhooks, analyze them for anomalies/compliance issues, "
            "and assign a priority rank (High, Medium, Low).\n\n"
            "CRITICAL PRIORITIZATION CRITERIA:\n"
            "- HIGH: Severe delivery failures (bounces > 10%), TCPA quiet hours violations (SMS scheduled during 9PM-8AM), "
            "direct compliance anomalies, or brand voice mismatches (forbidden language).\n"
            "- MEDIUM: Cart abandonment from high-tier VIP cohorts, significant flow routing delays, or metric warnings.\n"
            "- LOW: Normal transaction receipts, standard checkout updates, and general user registrations.\n\n"
            "STRICT SYSTEM PROHIBITION: There is absolutely NO automated design or programmatic HTML visual layouts here. "
            "AI generation is strictly restricted to cognitive analysis and triage logic. Do not build UI designs.\n\n"
            "Return a clean JSON object containing exact keys: 'priority' (High/Medium/Low), "
            "'keywords' (a comma-separated string of flags/terms found), and 'diagnostic_summary' (a brief 1-sentence explanation)."
        )

        prompt = f"Analyze the following webhook payload from source: '{source}'.\nPayload:\n{payload_str}"

        # Call the model
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type="application/json",
                temperature=0.1
            )
        )
        
        # Parse the JSON response safely
        result = json.loads(response.text.strip())
        return {
            "priority": result.get("priority", "Low"),
            "keywords": result.get("keywords", "unknown"),
            "diagnostic": result.get("diagnostic_summary", "No summary provided.")
        }
    except Exception as e:
        print(f"Gemini API Triage Call failed: {e}")
        return local_rule_based_triage(payload_str, source)

def local_rule_based_triage(payload_str, source):
    """
    Fallback deterministic scanner in case the API key or SDK is unavailable.
    """
    priority = "Low"
    keywords = []
    diagnostic = "Deterministic rule-based backup scanning."
    
    payload_lower = payload_str.lower()
    
    # 1. Quiet Hours / Schedule check
    if "quiet_hours" in payload_lower or "tcpa" in payload_lower or "quiet" in payload_lower or "hour" in payload_lower:
        priority = "High"
        keywords.append("tcpa_warning")
    
    # 2. Severe Delivery failures
    if "bounce" in payload_lower or "failure" in payload_lower or "dropped" in payload_lower:
        priority = "High"
        keywords.append("delivery_failure")
        
    # 3. Compliance alerts
    if "stop" in payload_lower or "opt-out" in payload_lower or "optout" in payload_lower or "opt out" in payload_lower or "unsubscribe" in payload_lower:
        keywords.append("compliance_optout")
        
    # 4. Brand guidelines violation
    if "forbidden" in payload_lower or "brand_violation" in payload_lower:
        priority = "High"
        keywords.append("brand_voice_mismatch")

    if not keywords:
        keywords.append("standard_event")
        diagnostic = "Standard webhook event processed successfully with default priority."
    else:
        diagnostic = f"Triggered backup keywords: {', '.join(keywords)}."
        
    return {
        "priority": priority,
        "keywords": ", ".join(keywords),
        "diagnostic": diagnostic
    }

def main():
    print("=== ASCND DIGITAL: Agent #8 Webhook Triage Specialist ===")
    
    # Ensure database exists
    if not os.path.exists(DATABASE_NAME):
        print(f"Database {DATABASE_NAME} not found. Please run Node or Python schema setup first.")
        return

    # Connect to local SQLite
    conn = sqlite3.connect(DATABASE_NAME)
    cursor = conn.cursor()
    
    # Fetch pending webhooks
    cursor.execute("SELECT id, payload, source FROM webhook_queue WHERE status = 'Pending'")
    pending_webhooks = cursor.fetchall()
    
    if not pending_webhooks:
        print("No pending webhooks in queue. Sleeping...")
        conn.close()
        return

    print(f"Discovered {len(pending_webhooks)} pending webhook(s) in queue. Initializing triage...")

    for row_id, payload_str, source in pending_webhooks:
        print(f"\nProcessing Webhook ID: {row_id} | Source: {source}...")
        
        # Analyze using Gemini 2.5 Flash
        triage_data = triage_payload_with_gemini(payload_str, source)
        
        priority = triage_data.get("priority", "Low")
        keywords = triage_data.get("keywords", "")
        diagnostic = triage_data.get("diagnostic", "")
        analyzed_at = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
        
        # Update row inside local SQLite database
        cursor.execute("""
            UPDATE webhook_queue 
            SET priority = ?, keywords = ?, status = 'Processed', analyzed_at = ?
            WHERE id = ?
        """, (priority, keywords, analyzed_at, row_id))
        conn.commit()
        
        # Retrieve client name from payload if possible
        client_name = "Global Queue"
        try:
            payload_json = json.loads(payload_str)
            client_name = payload_json.get("company_name", payload_json.get("client_name", "Global Queue"))
        except:
            pass
        
        # Document triage step in central master CSV ledger (System Spec Section 3.1)
        description = f"Completed cognitive triage for webhook. Assigned priority '{priority}'. Diagnostic: {diagnostic}"
        metadata_str = json.dumps({"webhook_id": row_id, "keywords": keywords})
        append_csv_ledger(client_name, "Webhook Triage Specialist", "Webhook Triage Action", description, metadata_str)
        
        print(f"Triage Complete! ID: {row_id} -> Priority: {priority} | Keywords: [{keywords}]")
        print(f"Logged to Master CSV Ledger: {CSV_PATH}")

    conn.close()
    print("\nAll pending webhooks processed successfully.")

if __name__ == "__main__":
    main()
