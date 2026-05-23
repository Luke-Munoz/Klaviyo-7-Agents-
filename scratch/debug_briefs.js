import sqlite3 from 'sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), "agency_state.db");
const db = new sqlite3.Database(dbPath);

const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const dbQuery = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/(^_+|_+$)/g, "");

async function test() {
  const clientName = "ASCND Digital";
  const brandSlug = slugify(clientName);
  console.log("brandSlug:", brandSlug);

  const row = await dbGet(
    "SELECT rules_text FROM brand_guidelines WHERE client_id = ? OR client_id = 'general' ORDER BY client_id DESC LIMIT 1",
    [brandSlug]
  );
  console.log("Fetched row:", row);

  const products = await dbQuery(
    "SELECT title, price, description, category, features FROM shopify_products WHERE client_id = ?",
    [brandSlug]
  );
  console.log("Fetched products count:", products.length);

  const brandRules = row ? row.rules_text : "";
  const isCoffee = brandRules.toLowerCase().includes("coffee") || (products && products.some((p) => p.title.toLowerCase().includes("coffee") || (p.category && p.category.toLowerCase().includes("coffee"))));
  console.log("isCoffee resolved to:", isCoffee);

  db.close();
}

test().catch(console.error);
