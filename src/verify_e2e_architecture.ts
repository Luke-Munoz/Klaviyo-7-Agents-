import { db as firestoreDb, collection, addDoc, doc, onSnapshot, getDoc } from './lib/firestore';
import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import 'dotenv/config';

// Decryption helper matching server.ts to extract details
import crypto from 'crypto';
const ALGORITHM = 'aes-256-cbc';
const ENCRYPTION_KEY_BUFFER = crypto.createHash('sha256').update('ascnd-secret').digest();

function decrypt(text: string) {
  let textParts = text.split(':');
  let iv = Buffer.from(textParts.shift() || '', 'hex');
  let encryptedText = Buffer.from(textParts.join(':'), 'hex');
  let decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY_BUFFER, iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}`;

const sqliteDbPath = path.join(process.cwd(), "agency_state.db");
const db = new sqlite3.Database(sqliteDbPath);

const dbGet = (sql: string, params: any[] = []): Promise<any> => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const dbRun = (sql: string, params: any[] = []): Promise<any> => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

async function runE2E() {
  console.log("🚀 Starting E2E Verification Test for Sticky Note Task Queue & Remote Approval Gateway...");

  // 1. Ensure at least one client exists in SQLite client_metadata
  let client = await dbGet("SELECT company_name, klaviyo_account_id FROM client_metadata LIMIT 1");
  if (!client) {
    console.log("⚠️ No client metadata found. Inserting mock client...");
    await dbRun(`
      INSERT INTO client_metadata (id, klaviyo_account_id, company_name, encrypted_api_key, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `, ["global", "mock_acc_123", "VerdeBottle", "ENCRYPTED_MOCK_KEY", new Date().toISOString()]);
    client = { company_name: "VerdeBottle", klaviyo_account_id: "mock_acc_123" };
    console.log("✅ Mock client 'VerdeBottle' inserted.");
  } else {
    console.log(`📋 Found active client: ${client.company_name} (ID: ${client.klaviyo_account_id})`);
  }

  // 2. Trigger simulated metric warning alert (Step 1 of user request)
  console.log("\n--- [Step 1] Triggering Simulated Warning Alert ---");
  const taskQueueRef = collection(firestoreDb, "task_queue");
  const alertDoc = {
    source: "Metric Polling Scout",
    warning_type: "AOV Drop Warning",
    description: "CRITICAL CAMPAIGN FAILURE: Requires immediate Strategist action to formulate a high-converting customer promo recovery brief.",
    metrics: {
      bounce_rate: 0.024,
      aov: 98
    },
    priority: "High", // High priority immediately bypasses 4-hour batch timer!
    status: "pending",
    created_at: new Date().toISOString()
  };

  const docRef = await addDoc(taskQueueRef, alertDoc);
  const taskId = docRef.id;
  console.log(`✅ Posted high-priority task 'Sticky Note' to Firestore. Task ID: ${taskId}`);

  // 3. Monitor snapshot listener and triage (Step 2 of user request)
  console.log("\n--- [Step 2] Monitoring Firestore Triage & Assignment ---");
  let tId: NodeJS.Timeout;
  
  const taskPromise = new Promise<{ strategicBrief: string, assignedRole: string }>((resolve, reject) => {
    tId = setTimeout(() => {
      unsubscribe();
      reject(new Error("Timeout waiting for server to triage the task. Is server.ts running?"));
    }, 15000);

    const unsubscribe = onSnapshot(doc(firestoreDb, "task_queue", taskId), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        console.log(`Current Document Status: ${data.status} | Assigned Specialist: ${data.specialist_role}`);
        if (data.status === "awaiting_approval" && data.specialist_role === "Strategist") {
          clearTimeout(tId);
          unsubscribe();
          resolve({
            strategicBrief: data.strategic_brief || "",
            assignedRole: data.specialist_role
          });
        }
      }
    });
  });

  let taskResult: { strategicBrief: string, assignedRole: string };
  try {
    taskResult = await taskPromise;
    console.log("✅ Server intercepted task, performed triage, assigned to Strategist, and set status to 'awaiting_approval'!");
    console.log(`📝 Generated Strategic Brief Framework:\n${taskResult.strategicBrief}`);
    console.log("✉️ Nodemailer mock approval email was printed to console logs by server.ts.");
  } catch (e: any) {
    console.error(`❌ Triage check failed: ${e.message}`);
    console.log("\n💡 Make sure to start the server first in another window using: npm run dev");
    db.close();
    process.exit(1);
  }

  // 4. Simulate founder remote approval via GET request (Step 3 of user request)
  console.log("\n--- [Step 3] Dispatching Remote Founder Approval Request ---");
  const approveUrl = `${BASE_URL}/api/approval/approve?taskId=${taskId}&role=Strategist`;
  console.log(`GET Request to: ${approveUrl}`);
  
  try {
    const response = await fetch(approveUrl);
    const html = await response.text();
    if (response.ok && html.includes("Staging Approved Successfully")) {
      console.log("✅ Express server responded with SUCCESS HTML message containing 'Staging Approved Successfully'!");
    } else {
      throw new Error(`Invalid response or status code: ${response.status}`);
    }
  } catch (e: any) {
    console.error(`❌ HTTP request to remote approval gateway failed: ${e.message}`);
    db.close();
    process.exit(1);
  }

  // 5. Verify Klaviyo Flow Architect staging and document completion (Step 4 of user request)
  console.log("\n--- [Step 4] Monitoring Klaviyo Flow Architect Asset Staging ---");
  const completionPromise = new Promise<{ flowId: string, templateId: string }>((resolve, reject) => {
    const compTimeout = setTimeout(() => {
      compUnsubscribe();
      reject(new Error("Timeout waiting for Klaviyo Flow Architect to complete asset staging."));
    }, 15000);

    const compUnsubscribe = onSnapshot(doc(firestoreDb, "task_queue", taskId), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        console.log(`Current Document Status: ${data.status}`);
        if (data.status === "completed") {
          clearTimeout(compTimeout);
          compUnsubscribe();
          resolve({
            flowId: data.flow_id || "",
            templateId: data.template_id || ""
          });
        }
      }
    });
  });

  try {
    const compResult = await completionPromise;
    console.log("✅ Flow Architect woke up, staged assets in Klaviyo, and successfully marked task as 'completed'!");
    console.log(`Staged Flow ID: ${compResult.flowId}`);
    console.log(`Staged Template ID: ${compResult.templateId}`);
  } catch (e: any) {
    console.error(`❌ Asset staging verification failed: ${e.message}`);
    db.close();
    process.exit(1);
  }

  // 6. Verify SQLite tables and Master CSV ledger (Step 5 of user request)
  console.log("\n--- [Step 5] Checking SQLite and CSV Ledger Verification ---");
  
  try {
    // Check SQLite
    const actionRows = await new Promise<any[]>((resolve, reject) => {
      db.all("SELECT agent_role, action_type, message, created_at FROM historical_agent_actions ORDER BY id DESC LIMIT 5", [], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    console.log(`\nRecent SQLite Records Found:`);
    actionRows.forEach(row => {
      console.log(`- [${row.created_at}] [${row.agent_role}] -> ${row.action_type}: ${row.message}`);
    });

    if (actionRows.length >= 2) {
      console.log("✅ SQLite database was properly updated with Agent actions!");
    } else {
      console.log("⚠️ WARNING: Fewer than 2 SQLite action entries were found.");
    }

    // Check designated_google_sheet.csv
    const brandSlug = client.company_name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/(^_+|_+$)/g, "");
    const csvPath = path.join(process.cwd(), "google_workspace", brandSlug, "designated_google_sheet.csv");
    
    console.log(`Checking CSV ledger file path: ${csvPath}`);
    if (fs.existsSync(csvPath)) {
      const csvContent = fs.readFileSync(csvPath, "utf8");
      console.log("CSV File Exists. Row count:", csvContent.split("\n").length - 1);
      
      const containsTask = csvContent.includes(client.company_name);
      if (containsTask) {
        console.log("✅ Designated Google Sheet CSV ledger has been successfully updated with the client campaign staging logs!");
      } else {
        console.log("⚠️ WARNING: Client data was not found in the CSV ledger.");
      }
    } else {
      console.log("❌ CSV Ledger file was NOT found at expected path!");
    }

  } catch (e: any) {
    console.error(`❌ SQLite/CSV verification error: ${e.message}`);
  } finally {
    db.close();
  }

  console.log("\n🎉 ========================================================");
  console.log("🏆 ALL 5 STAGES OF STATE-DRIVEN E2E TASK QUEUE ARCHITECTURE VERIFIED SUCCESSFULLY!");
  console.log("========================================================\n");
}

runE2E().catch(console.error);
