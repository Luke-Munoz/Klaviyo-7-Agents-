import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('agency_state.db');

db.serialize(() => {
  // Alter table to add columns if they don't exist
  db.run("ALTER TABLE client_metadata ADD COLUMN shopify_two_year_pulled_at TEXT", () => {});
  db.run("ALTER TABLE client_metadata ADD COLUMN historical_aov REAL", () => {});
  db.run("ALTER TABLE client_metadata ADD COLUMN historical_aov_split_target REAL", () => {});
  db.run("ALTER TABLE client_metadata ADD COLUMN historical_retention_days INTEGER", () => {});
  db.run("ALTER TABLE client_metadata ADD COLUMN historical_baseline_days INTEGER", () => {});
  db.run("ALTER TABLE client_metadata ADD COLUMN historical_bronze_count INTEGER", () => {});
  db.run("ALTER TABLE client_metadata ADD COLUMN historical_silver_count INTEGER", () => {});
  db.run("ALTER TABLE client_metadata ADD COLUMN historical_gold_count INTEGER", () => {});
  db.run("ALTER TABLE client_metadata ADD COLUMN historical_platinum_count INTEGER", () => {});

  // Update metadata to wipe all Shopify sync caches for Bar and Bar (VHzQxG)
  db.run(`
    UPDATE client_metadata
    SET shopify_two_year_pulled_at = NULL,
        historical_aov = NULL,
        historical_aov_split_target = NULL,
        historical_retention_days = NULL,
        historical_baseline_days = NULL,
        historical_bronze_count = NULL,
        historical_silver_count = NULL,
        historical_gold_count = NULL,
        historical_platinum_count = NULL
    WHERE klaviyo_account_id = 'VHzQxG'
  `, (err) => {
    if (err) console.error("Error wiping client metadata:", err);
    else console.log("Successfully wiped client metadata for Bar and Bar (VHzQxG)!");
  });

  // Delete cached orders
  db.run("DELETE FROM shopify_orders WHERE client_id = 'VHzQxG'", (err) => {
    if (err) console.error("Error deleting shopify orders:", err);
    else console.log("Successfully deleted all cached shopify orders for Bar and Bar!");
  });

  // Delete historical actions so he can test agent feed
  db.run("DELETE FROM historical_agent_actions WHERE client_id = 'VHzQxG'", (err) => {
    if (err) console.error("Error deleting historical agent actions:", err);
    else console.log("Successfully deleted historical agent actions for Bar and Bar!");
  });
});

db.close();
