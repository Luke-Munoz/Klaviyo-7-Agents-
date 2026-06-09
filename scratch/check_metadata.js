import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('agency_state.db');

db.all("SELECT klaviyo_account_id, company_name, google_drive_folder_url, google_tasks_list_url, strategy_approvals_url, copywriting_approvals_url, flow_staging_approvals_url, compliance_approvals_url, shopify_two_year_pulled_at FROM client_metadata", [], (err, rows) => {
  if (err) {
    console.error("Error querying client_metadata:", err);
  } else {
    console.log("=== client_metadata rows ===");
    console.log(JSON.stringify(rows, null, 2));
  }
  
  db.all("SELECT id, agent_role, action_type, message, created_at FROM historical_agent_actions ORDER BY id DESC LIMIT 5", [], (err2, rows2) => {
    if (err2) {
      console.error("Error querying historical_agent_actions:", err2);
    } else {
      console.log("=== recent historical_agent_actions ===");
      console.log(JSON.stringify(rows2, null, 2));
    }
    db.close();
  });
});
