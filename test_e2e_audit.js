import sqlite3 from 'sqlite3';
import crypto from 'crypto';
import "dotenv/config";

const ALGORITHM = 'aes-256-cbc';
const ENCRYPTION_KEY_BUFFER = process.env.ENCRYPTION_KEY 
  ? Buffer.from(process.env.ENCRYPTION_KEY, 'hex') 
  : crypto.createHash('sha256').update('ascnd-secret').digest();

function decrypt(text) {
  let textParts = text.split(':');
  let iv = Buffer.from(textParts.shift(), 'hex');
  let encryptedText = Buffer.from(textParts.join(':'), 'hex');
  let decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY_BUFFER, iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}

const db = new sqlite3.Database('agency_state.db');

db.get("SELECT encrypted_api_key FROM client_metadata WHERE klaviyo_account_id = 'SnmUzK'", [], async (err, row) => {
  if (err || !row) {
    console.error("❌ Failed to fetch key from SQLite database:", err);
    db.close();
    process.exit(1);
  }

  const encryptedKey = row.encrypted_api_key;
  const decryptedKey = decrypt(encryptedKey);
  console.log("🔓 Decrypted client Klaviyo API key successfully.");

  const payload = {
    workspaceToken: "mock-google-workspace-token-luke",
    clientId: "SnmUzK"
  };

  const headers = {
    'Content-Type': 'application/json',
    'x-firebase-token': 'mock-local-token',
    'x-klaviyo-key': encryptedKey,
    'x-client-id': 'SnmUzK',
    'authorization': 'mock-google-workspace-token-luke'
  };

  console.log("🚀 Dispatched POST request to local Express server `/api/run-audit`...");

  try {
    const res = await fetch('http://localhost:3000/api/run-audit?clientId=SnmUzK', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });

    const data = await res.json();

    if (res.ok && data.success) {
      console.log("\n✅ E2E Integration Audit Test Succeeded!");
      console.log("-----------------------------------------");
      console.log(`💬 Response Message: ${data.message}`);
      console.log(`📂 Calculated AOV Split Threshold: $${data.threshold}`);
      console.log(`📝 Generated Google Doc Brief URL: ${data.docUrl}`);
      console.log(`📊 Generated Google Sheet Ledger URL: ${data.sheetResult}`);
      console.log("-----------------------------------------");
      console.log("👉 Google Drive & Sheets structures compiled successfully under isolated mock credentials.");
      db.close();
      process.exit(0);
    } else {
      console.error("❌ E2E Integration Audit Test Failed:", data.error || data);
      db.close();
      process.exit(1);
    }
  } catch (error) {
    console.error("❌ Error making fetch request to local server:", error);
    db.close();
    process.exit(1);
  }
});
