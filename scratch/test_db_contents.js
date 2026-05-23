import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('agency_state.db');

db.serialize(() => {
  console.log("=== BRAND GUIDELINES ===");
  db.all("SELECT * FROM brand_guidelines", [], (err, rows) => {
    if (err) {
      console.error(err);
    } else {
      console.log(rows);
    }
  });

  console.log("=== SHOPIFY PRODUCTS ===");
  db.all("SELECT * FROM shopify_products", [], (err, rows) => {
    if (err) {
      console.error(err);
    } else {
      console.log(rows);
    }
  });
});

db.close();
