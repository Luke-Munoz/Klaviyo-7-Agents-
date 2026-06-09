import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('agency_state.db');

db.all("PRAGMA table_info(client_metadata)", [], (err, rows) => {
  if (err) {
    console.error("Error querying table info:", err);
  } else {
    console.log("=== client_metadata columns ===");
    for (const col of rows) {
      console.log(`- ${col.name} (${col.type})`);
    }
  }
  db.close();
});
