import sqlite3 from 'sqlite3';
const db = new sqlite3.Database('agency_state.db');

db.serialize(() => {
  console.log("🔍 Current Mock Agency Client Shopify setup:");
  db.get("SELECT id, company_name, shopify_shop_name, shopify_client_id FROM client_metadata WHERE id = 'mock-id-123'", [], (err, row) => {
    if (err) console.error(err);
    else console.log(row);
  });

  console.log("🧹 Wiping Shopify store linkage and tokens for 'Mock Agency Client'...");
  db.run(`
    UPDATE client_metadata 
    SET shopify_shop_name = NULL, 
        encrypted_shopify_api_key = NULL, 
        shopify_client_id = NULL, 
        encrypted_shopify_client_secret = NULL, 
        encrypted_shopify_access_token = NULL, 
        shopify_expires_at = NULL 
    WHERE id = 'mock-id-123'
  `, [], function(err) {
    if (err) {
      console.error("❌ Failed to wipe Shopify linkage:", err.message);
    } else {
      console.log(`✅ Successfully wiped Shopify linkage. Rows updated: ${this.changes}`);
    }
  });

  console.log("🔍 New Mock Agency Client setup:");
  db.get("SELECT id, company_name, shopify_shop_name, shopify_client_id FROM client_metadata WHERE id = 'mock-id-123'", [], (err, row) => {
    if (err) console.error(err);
    else console.log(row);
  });
});

db.close();
