import sqlite3 from 'sqlite3';
import path from 'path';

const DATABASE_NAME = "agency_state.db";
const db = new sqlite3.Database(DATABASE_NAME);

const clientSlug = "ascnd_digital";

const coffeeGuidelines = `
# Brand Voice & Compliance Guidelines: ASCND Coffee Co.

## Core Brand Directives
- Industry: Specialty coffee beans and eco-friendly brewing gear.
- Emphasize high-converting, psychological copy hooks.
- Maintain an elegant, premium, data-driven brand voice focusing on taste notes and direct trade origin.

## Forbidden Words & Restricted Copy Sanitization
Certain spammy or non-premium words are strictly banned to safeguard deliverability and reputation.
Do NOT use the following banned words in any of the copy or headers. Instead, programmatically use premium replacements:
- Instead of "cheap", use "affordable" or "high-value".
- Instead of "buy", use "invest" or "secure".
- Instead of "free gift", use "complimentary addition".
- Instead of "guarantee", use "absolute assurance".
- Instead of "spam", use "high-frequency messaging".
`;

const mockProducts = [
  {
    product_id: "prod_ethiopian_01",
    title: "Ethiopian Yirgacheffe Single-Origin",
    price: 24.00,
    description: "Jasmine aroma, bright blueberry undertones, and a crisp lemon-tea finish. Light roasted.",
    category: "Coffee Beans",
    features: "Jasmine notes · Organic Arabica · Single-Origin · Light Roast"
  },
  {
    product_id: "prod_sumatran_02",
    title: "Sumatran Dark Forest Blend",
    price: 26.00,
    description: "Rich earthiness, deep dark chocolate notes, full velvety body and low acidity. Dark roasted.",
    category: "Coffee Beans",
    features: "Earthy aroma · Dark Chocolate notes · Wild Harvested · Dark Roast"
  },
  {
    product_id: "prod_guatemalan_03",
    title: "Guatemalan Antigua Reserve",
    price: 28.00,
    description: "Complex flavor profile featuring sweet cocoa nibs, spiced citrus, and a clean caramel finish.",
    category: "Coffee Beans",
    features: "Cocoa nibs · Direct Trade · Volcano Soil grown · Medium Roast"
  },
  {
    product_id: "prod_midnight_04",
    title: "Decaf Midnight Velvet",
    price: 25.00,
    description: "Decaffeinated using 100% chemical-free Swiss Water process. Rich caramel and sweet almond notes.",
    category: "Coffee Beans",
    features: "Swiss Water Process · Chemical-Free · Caramel notes · Medium-Dark Roast"
  }
];

db.serialize(() => {
  // 1. Ingest Guidelines
  db.run(`
    INSERT INTO brand_guidelines (client_id, rules_text, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(client_id) DO UPDATE SET
      rules_text = excluded.rules_text,
      updated_at = excluded.updated_at
  `, [clientSlug, coffeeGuidelines, new Date().toISOString()], (err) => {
    if (err) {
      console.error("Failed to seed coffee guidelines:", err);
    } else {
      console.log("Seeded coffee guidelines successfully!");
    }
  });

  // 2. Ingest Products
  db.run("DELETE FROM shopify_products WHERE client_id = ?", [clientSlug], (err) => {
    if (err) console.error("Error clearing old products:", err);
    
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO shopify_products (client_id, product_id, title, price, description, category, features, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    mockProducts.forEach((p) => {
      stmt.run(
        clientSlug,
        p.product_id,
        p.title,
        p.price,
        p.description,
        p.category,
        p.features,
        new Date().toISOString()
      );
    });

    stmt.finalize((err2) => {
      if (err2) {
        console.error("Failed to seed products:", err2);
      } else {
        console.log("Seeded 4 mock coffee products into SQLite!");
      }
      db.close();
    });
  });
});
