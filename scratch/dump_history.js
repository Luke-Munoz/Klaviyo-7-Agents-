import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('agency_state.db');

db.all("SELECT * FROM historical_agent_actions ORDER BY id DESC LIMIT 10", (err, rows) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log("=== LATEST HISTORICAL AGENT ACTIONS ===");
  rows.forEach(r => {
    console.log(`[${r.created_at}] ID:${r.id} Client:${r.client_id} Role:${r.agent_role} Action:${r.action_type}`);
    console.log(`Message: ${r.message}`);
    console.log(`Details: ${r.details}`);
    console.log("---------------------------------------");
  });
  db.close();
});
