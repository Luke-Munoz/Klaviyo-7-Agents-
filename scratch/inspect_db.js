import sqlite3 from 'sqlite3';
const db = new sqlite3.Database('agency_state.db');

db.all("SELECT id, klaviyo_account_id, company_name, shopify_shop_name FROM client_metadata", [], (err, rows) => {
  if (err) {
    console.error(err);
  } else {
    console.log("Client Metadata Rows:", rows);
  }
  db.close();
});
