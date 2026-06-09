import sqlite3 from 'sqlite3';
const db = new sqlite3.Database('agency_state.db');

db.serialize(() => {
  db.run("DELETE FROM shopify_products WHERE client_id = 'mock-id-123'", [], function(err) {
    if (err) console.error(err);
    else console.log(`Deleted cached products for Mock Agency Client: ${this.changes} rows.`);
  });

  db.run("DELETE FROM shopify_orders WHERE client_id = 'mock-id-123'", [], function(err) {
    if (err) console.error(err);
    else console.log(`Deleted cached orders for Mock Agency Client: ${this.changes} rows.`);
  });
});

db.close();
