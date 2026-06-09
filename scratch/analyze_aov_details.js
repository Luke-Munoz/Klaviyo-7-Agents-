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

    // Analyze different factors
    // 1. Cancelled orders
    const nonCancelled = allOrders.filter(o => !o.cancelled_at);
    const nonCancelledSales = nonCancelled.reduce((sum, o) => sum + parseFloat(o.total_price || 0), 0);
    const nonCancelledAov = nonCancelled.length > 0 ? (nonCancelledSales / nonCancelled.length) : 0;
    console.log(`EXCLUDING CANCELLED: Count = ${nonCancelled.length}, AOV = $${nonCancelledAov.toFixed(2)}`);

    // 2. Test orders
    const nonTest = allOrders.filter(o => !o.test);
    const nonTestSales = nonTest.reduce((sum, o) => sum + parseFloat(o.total_price || 0), 0);
    const nonTestAov = nonTest.length > 0 ? (nonTestSales / nonTest.length) : 0;
    console.log(`EXCLUDING TEST: Count = ${nonTest.length}, AOV = $${nonTestAov.toFixed(2)}`);

    // 3. Excluding both Cancelled and Test
    const cleanOrders = allOrders.filter(o => !o.cancelled_at && !o.test);
    const cleanSales = cleanOrders.reduce((sum, o) => sum + parseFloat(o.total_price || 0), 0);
    const cleanAov = cleanOrders.length > 0 ? (cleanSales / cleanOrders.length) : 0;
    console.log(`EXCLUDING BOTH CANCELLED & TEST: Count = ${cleanOrders.length}, AOV = $${cleanAov.toFixed(2)}`);

    // 4. Financial statuses distribution
    const finStatuses = {};
    allOrders.forEach(o => {
      finStatuses[o.financial_status] = (finStatuses[o.financial_status] || 0) + 1;
    });
    console.log("Financial Statuses:", finStatuses);

    // Let's print the AOV for strictly 'paid' and excluding test & cancelled
    const strictlyPaidClean = allOrders.filter(o => o.financial_status === 'paid' && !o.test && !o.cancelled_at);
    const spcSales = strictlyPaidClean.reduce((sum, o) => sum + parseFloat(o.total_price || 0), 0);
    const spcAov = strictlyPaidClean.length > 0 ? (spcSales / strictlyPaidClean.length) : 0;
    console.log(`STRICTLY PAID, NO TEST, NO CANCELLED: Count = ${strictlyPaidClean.length}, AOV = $${spcAov.toFixed(2)}`);

    // What if the user is looking at subtotal_price instead of total_price (no tax, no shipping)?
    const subtotalSales = cleanOrders.reduce((sum, o) => sum + parseFloat(o.subtotal_price || 0), 0);
    const subtotalAov = cleanOrders.length > 0 ? (subtotalSales / cleanOrders.length) : 0;
    console.log(`SUBTOTAL (Excluding Tax & Shipping), NO TEST/CANCELLED: Count = ${cleanOrders.length}, AOV = $${subtotalAov.toFixed(2)}`);

    // Subtotal on strictly paid, no test, no cancelled
    const subtotalPaidSales = strictlyPaidClean.reduce((sum, o) => sum + parseFloat(o.subtotal_price || 0), 0);
    const subtotalPaidAov = strictlyPaidClean.length > 0 ? (subtotalPaidSales / strictlyPaidClean.length) : 0;
    console.log(`SUBTOTAL STRICTLY PAID, NO TEST/CANCELLED: Count = ${strictlyPaidClean.length}, AOV = $${subtotalPaidAov.toFixed(2)}`);

  } catch (e) {
    console.error(e);
  } finally {
    db.close();
  }
});
