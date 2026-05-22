import urllib.request
import json
import sys

def send_mock_webhook(event_type):
    url = "http://localhost:3000/api/webhook"
    headers = {
        "Content-Type": "application/json",
        "x-webhook-source": "Shopify" if "cart" in event_type else "Klaviyo"
    }

    if event_type == "tcpa_violation":
        # TCPA Violation: SMS Scheduled during Quiet Hours (11:30 PM) & Missing STOP keyword
        payload = {
            "company_name": "Klaviyo Test Realm",
            "event_type": "sms_campaign_dispatch",
            "recipient_phone": "+15550199",
            "message_body": "FLASH SALE! 50% off all items tonight only. Shop here: https://bit.ly/deal",
            "scheduled_time": "2026-05-22T23:30:00-05:00", 
            "notes": "Missing unsubscribe instructions and scheduled during quiet hours."
        }
        description = "Simulating a critical TCPA Quiet Hours & Missing Opt-out violation."
        
    elif event_type == "delivery_failure":
        # High Bounce Rate / Delivery failure
        payload = {
            "company_name": "Klaviyo Test Realm",
            "event_type": "campaign_bounce_alert",
            "campaign_id": "camp_01J9X",
            "subject": "Weekly Newsletter",
            "total_sent": 5000,
            "hard_bounces": 650, # 13% bounce rate (Threshold > 10% is High priority)
            "diagnostic": "MTA reported: 550 User Unknown"
        }
        description = "Simulating a severe email delivery failure (13% bounce rate)."
        
    elif event_type == "vip_abandonment":
        # Medium Priority: VIP customer abandoned cart
        payload = {
            "company_name": "Klaviyo Test Realm",
            "event_type": "cart_abandoned",
            "customer": {
                "email": "munozluke1@gmail.com",
                "segment": "Platinum VIP",
                "historical_ltv": 2450.00
            },
            "cart_value": 320.00
        }
        description = "Simulating a Medium-priority Platinum VIP checkout abandonment."
        
    else:
        # Low Priority: Standard event
        payload = {
            "company_name": "Klaviyo Test Realm",
            "event_type": "customer_registered",
            "email": "tester@example.com",
            "source": "Newsletter Popup"
        }
        description = "Simulating a standard newsletter registration event."

    print(f"\nSending payload: {description}")
    
    req = urllib.request.Request(url, data=json.dumps(payload).encode('utf-8'), headers=headers)
    try:
        with urllib.request.urlopen(req) as response:
            res_body = response.read().decode('utf-8')
            print("Response from Server:", res_body)
    except Exception as e:
        print(f"Error connecting to local server at {url}. Make sure your Express server is running on port 3000! Details: {e}")

if __name__ == "__main__":
    event = "tcpa_violation"
    if len(sys.argv) > 1:
        event = sys.argv[1]
        
    if event not in ["tcpa_violation", "delivery_failure", "vip_abandonment", "standard"]:
        print("Usage: python simulate_webhook.py [tcpa_violation | delivery_failure | vip_abandonment | standard]")
        sys.exit(1)
        
    send_mock_webhook(event)
