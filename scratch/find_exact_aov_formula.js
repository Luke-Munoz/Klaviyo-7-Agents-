import sqlite3 from 'sqlite3';
import crypto from 'crypto';
import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const db = new sqlite3.Database('agency_state.db');

const ALGORITHM = 'aes-256-cbc';
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;
const ENCRYPTION_KEY_BUFFER = ENCRYPTION_KEY ? Buffer.from(ENCRYPTION_KEY, 'hex') : crypto.createHash('sha256').update('ascnd-secret').digest();

function decrypt(text) {
  if (!text || !text.includes(':')) return "";
  let textParts = text.split(':');
  let iv = Buffer.from(textParts.shift(), 'hex');
  let encryptedText = Buffer.from(textParts.join(':'), 'hex');
  let decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY_BUFFER, iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}

db.get("SELECT shopify_shop_name, encrypted_shopify_access_token FROM client_metadata WHERE klaviyo_account_id = 'VHzQxG'", [], async (err, row) => {
  if (err || !row) {
    db.close();
    return;
  }

  const { shopify_shop_name, encrypted_shopify_access_token } = row;
  const token = decrypt(encrypted_shopify_access_token);

  const twoYearsAgo = new Date();
  twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);

  try {
    let allOrders = [];
    let nextUrl = `https://${shopify_shop_name}.myshopify.com/admin/api/2026-04/orders.json?status=any&limit=250&created_at_min=${twoYearsAgo.toISOString()}`;
    
    while (nextUrl) {
      const res = await fetch(nextUrl, {
        headers: { "X-Shopify-Access-Token": token, "Accept": "application/json" }
      });
      const data = await res.json();
      allOrders = allOrders.concat(data.orders || []);
      const linkHeader = res.headers.get('link');
      nextUrl = null;
      if (linkHeader) {
        const match = linkHeader.match(/<([^>]+)>;\s*rel="next"/);
        if (match) nextUrl = match[1];
      }
    }

    console.log(`Fetched ${allOrders.length} total orders.`);

    // Let's test combinations
    const testCases = [
      { name: "Total Price, All Orders", getVal: o => parseFloat(o.total_price || 0), filter: o => true },
      { name: "Total Price, Non-Cancelled", getVal: o => parseFloat(o.total_price || 0), filter: o => !o.cancelled_at },
      { name: "Total Price, Strictly Paid", getVal: o => parseFloat(o.total_price || 0), filter: o => o.financial_status === 'paid' },
      { name: "Total Price, Strictly Paid & Non-Cancelled", getVal: o => parseFloat(o.total_price || 0), filter: o => o.financial_status === 'paid' && !o.cancelled_at },
      
      { name: "Subtotal Price, All Orders", getVal: o => parseFloat(o.subtotal_price || 0), filter: o => true },
      { name: "Subtotal Price, Non-Cancelled", getVal: o => parseFloat(o.subtotal_price || 0), filter: o => !o.cancelled_at },
      { name: "Subtotal Price, Strictly Paid", getVal: o => parseFloat(o.subtotal_price || 0), filter: o => o.financial_status === 'paid' },
      { name: "Subtotal Price, Strictly Paid & Non-Cancelled", getVal: o => parseFloat(o.subtotal_price || 0), filter: o => o.financial_status === 'paid' && !o.cancelled_at },
      { name: "Subtotal Price, Exclude Refunded & Cancelled", getVal: o => parseFloat(o.subtotal_price || 0), filter: o => o.financial_status !== 'refunded' && !o.cancelled_at }
    ];

    testCases.forEach(tc => {
      const filtered = allOrders.filter(tc.filter);
      const total = filtered.reduce((sum, o) => sum + tc.getVal(o), 0);
      const aov = filtered.length > 0 ? (total / filtered.length) : 0;
      console.log(`- ${tc.name}: Count = ${filtered.length}, Sales = $${total.toFixed(2)}, AOV = $${aov.toFixed(2)}`);
    });

  } catch (e) {
    console.error(e);
  } finally {
    db.close();
  }
});
