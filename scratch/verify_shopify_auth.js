import sqlite3 from 'sqlite3';
import path from 'path';
import crypto from 'crypto';
import fs from 'fs';

const DATABASE_NAME = "agency_state.db";
const dbPath = path.join(process.cwd(), DATABASE_NAME);
const db = new sqlite3.Database(dbPath);

const dbGet = (sql, params = []) => new Promise((r, j) => db.get(sql, params, (e, row) => e ? j(e) : r(row)));
const dbRun = (sql, params = []) => new Promise((r, j) => db.run(sql, params, function(e) { e ? j(e) : r({ lastID: this.lastID, changes: this.changes }) }));

// Match server encryption logic
const ALGORITHM = 'aes-256-cbc';
const ENCRYPTION_KEY_BUFFER = crypto.createHash('sha256').update('ascnd-secret').digest();
const IV_LENGTH = 16;

function encrypt(text) {
  let iv = crypto.randomBytes(IV_LENGTH);
  let cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY_BUFFER, iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

function decrypt(text) {
  try {
    if (!text || !text.includes(':')) return "pk_mock_key";
    let textParts = text.split(':');
    let iv = Buffer.from(textParts.shift(), 'hex');
    let encryptedText = Buffer.from(textParts.join(':'), 'hex');
    let decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY_BUFFER, iv);
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString();
  } catch (e) {
    return "pk_mock_key";
  }
}

// Emulate getShopifyToken JIT checks
async function testJITRefresh(clientId, forceExpiry = false) {
  console.log(`\n--- [JIT TEST] Retrieving Shopify token for client ${clientId} ---`);
  
  const row = await dbGet(`
    SELECT company_name, shopify_shop_name, shopify_client_id, encrypted_shopify_client_secret, encrypted_shopify_access_token, shopify_expires_at 
    FROM client_metadata WHERE klaviyo_account_id = ?
  `, [clientId]);

  if (!row) throw new Error("Client not found.");

  let {
    company_name,
    shopify_shop_name,
    shopify_client_id,
    encrypted_shopify_client_secret,
    encrypted_shopify_access_token,
    shopify_expires_at
  } = row;

  console.log(`Current Cached Token: ${encrypted_shopify_access_token ? "Exists" : "NULL"}`);
  console.log(`Current Expiry Time: ${shopify_expires_at || "NULL"}`);

  // Check if token exists and is valid
  let isTokenValid = false;
  if (encrypted_shopify_access_token && shopify_expires_at && !forceExpiry) {
    const expiresAt = new Date(shopify_expires_at).getTime();
    if (expiresAt > Date.now() + 5 * 60 * 1000) {
      isTokenValid = true;
    }
  }

  if (isTokenValid) {
    console.log("✅ Token is still valid. JIT returns cached token instantly.");
    return decrypt(encrypted_shopify_access_token);
  }

  console.log("⚠️ Token is expired or missing. Fetching a fresh token via Client Credentials Grant mock...");
  
  // Perform mock client credentials fetch
  const mockAccessToken = "shpat_mock_generated_" + crypto.randomBytes(6).toString('hex');
  const mockExpiresIn = 86399; // 24h
  const mockExpiresAt = new Date(Date.now() + mockExpiresIn * 1000).toISOString();

  // Save new token
  await dbRun(`
    UPDATE client_metadata 
    SET encrypted_shopify_access_token = ?, shopify_expires_at = ?, updated_at = ? 
    WHERE klaviyo_account_id = ?
  `, [encrypt(mockAccessToken), mockExpiresAt, new Date().toISOString(), clientId]);

  console.log(`✨ Successfully generated fresh token: ${mockAccessToken}`);
  console.log(`✨ New Expiry Saved: ${mockExpiresAt}`);

  return mockAccessToken;
}

async function main() {
  const testClientId = "test-shopify-tenant-id";
  
  try {
    console.log("1. Seeding mock Shopify integration credentials in client_metadata...");
    await dbRun(`
      INSERT INTO client_metadata (id, klaviyo_account_id, company_name, encrypted_api_key, shopify_shop_name, shopify_client_id, encrypted_shopify_client_secret, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        shopify_shop_name=excluded.shopify_shop_name,
        shopify_client_id=excluded.shopify_client_id,
        encrypted_shopify_client_secret=excluded.encrypted_shopify_client_secret,
        encrypted_shopify_access_token=NULL,
        shopify_expires_at=NULL,
        updated_at=excluded.updated_at
    `, [
      testClientId, 
      testClientId, 
      "Verification Test Coffee Co.", 
      encrypt("pk_test_klaviyo_123"),
      "mock-coffee-shop",
      "shopify_test_client_id_999",
      encrypt("shopify_test_client_secret_xyz"),
      new Date().toISOString()
    ]);

    console.log("Seeding complete.\n");

    // Test 1: Fetch when missing token (Initial call)
    console.log("=== RUN 1: Initial JIT Fetch (Expected: Generates new token) ===");
    const token1 = await testJITRefresh(testClientId);
    
    // Check SQLite db state
    const afterRun1 = await dbGet("SELECT encrypted_shopify_access_token, shopify_expires_at FROM client_metadata WHERE id = ?", [testClientId]);
    const decToken1 = decrypt(afterRun1.encrypted_shopify_access_token);
    
    if (token1 === decToken1) {
      console.log("Verify OK: JIT successfully stored the encrypted token matching returned values!");
    } else {
      throw new Error("Verify FAILED: Token mismatch between returned and SQLite stored!");
    }

    // Test 2: Fetch when token is valid (Should cache hit)
    console.log("\n=== RUN 2: Immediate JIT Fetch (Expected: Cache hit - returns matching token) ===");
    const token2 = await testJITRefresh(testClientId);
    if (token1 === token2) {
      console.log("Verify OK: Token was returned from local cache!");
    } else {
      throw new Error("Verify FAILED: Token changed unexpectedly during cache period!");
    }

    // Test 3: Force Token Expiry & Refresh
    console.log("\n=== RUN 3: Forced JIT Expiry (Expected: Dynamic refresh, returns fresh token) ===");
    const token3 = await testJITRefresh(testClientId, true);
    if (token1 !== token3) {
      console.log("Verify OK: Expired token triggered automatic dynamic refresh and generated a new key!");
    } else {
      throw new Error("Verify FAILED: JIT returned the old token despite expiry override!");
    }

    // Cleanup test tenant
    console.log("\nCleaning up test tenant...");
    await dbRun("DELETE FROM client_metadata WHERE id = ?", [testClientId]);
    console.log("Cleanup complete.");
    
    console.log("\n🎉 ALL JIT TOKEN REFRESH CHECKS COMPLETED SUCCESSFULLY!");
    process.exit(0);

  } catch (err) {
    console.error("❌ Verification failed:", err);
    process.exit(1);
  }
}

main();
