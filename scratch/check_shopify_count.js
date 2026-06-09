import sqlite3 from 'sqlite3';
import crypto from 'crypto';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import path from 'path';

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

db.get("SELECT company_name, shopify_shop_name, encrypted_shopify_access_token FROM client_metadata WHERE klaviyo_account_id = 'VHzQxG'", [], async (err, row) => {
  if (err || !row) {
    console.error("Client VHzQxG not found in metadata or error:", err);
    db.close();
    return;
  }

  const { company_name, shopify_shop_name, encrypted_shopify_access_token } = row;
  const token = decrypt(encrypted_shopify_access_token);
  console.log(`Successfully retrieved Shopify token for ${company_name} (${shopify_shop_name})`);

  // Count orders in Shopify
  const twoYearsAgo = new Date();
  twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);

  const countUrl = `https://${shopify_shop_name}.myshopify.com/admin/api/2026-04/orders/count.json?status=any&created_at_min=${twoYearsAgo.toISOString()}`;
  
  try {
    const countRes = await fetch(countUrl, {
      headers: { "X-Shopify-Access-Token": token, "Accept": "application/json" }
    });
    const countData = await countRes.json();
    console.log("Shopify Count Response:", countData);

    // Let's retrieve all orders (handling pagination if count is > 250)
    let allOrders = [];
    let nextUrl = `https://${shopify_shop_name}.myshopify.com/admin/api/2026-04/orders.json?status=any&limit=250&created_at_min=${twoYearsAgo.toISOString()}`;
    
    while (nextUrl) {
      console.log(`Fetching orders from: ${nextUrl}`);
      const res = await fetch(nextUrl, {
        headers: { "X-Shopify-Access-Token": token, "Accept": "application/json" }
      });
      
      if (!res.ok) {
        console.error(`Fetch failed with status ${res.status}:`, await res.text());
        break;
      }

      const data = await res.json();
      const pageOrders = data.orders || [];
      allOrders = allOrders.concat(pageOrders);

      // Parse link header for next page pagination link
      const linkHeader = res.headers.get('link');
      nextUrl = null;
      if (linkHeader) {
        const match = linkHeader.match(/<([^>]+)>;\s*rel="next"/);
        if (match) {
          nextUrl = match[1];
        }
      }
    }

    console.log(`Fetched ${allOrders.length} total orders from Shopify.`);
    
    // Calculate AOV using standard total price
    const totalSales = allOrders.reduce((sum, o) => sum + parseFloat(o.total_price || 0), 0);
    const avgAov = allOrders.length > 0 ? (totalSales / allOrders.length) : 0;
    console.log(`STANDARD ALL ORDERS: Count = ${allOrders.length}, Total Sales = $${totalSales.toFixed(2)}, AOV = $${avgAov.toFixed(2)}`);

    // Let's filter out non-paid or cancelled/refunded or test orders?
    // What if the user only counts completed/financial_status = paid?
    const paidOrders = allOrders.filter(o => o.financial_status === 'paid' || o.financial_status === 'partially_refunded' || o.financial_status === 'authorized');
    const paidSales = paidOrders.reduce((sum, o) => sum + parseFloat(o.total_price || 0), 0);
    const paidAov = paidOrders.length > 0 ? (paidSales / paidOrders.length) : 0;
    console.log(`PAID/AUTHORIZED ORDERS: Count = ${paidOrders.length}, Total Sales = $${paidSales.toFixed(2)}, AOV = $${paidAov.toFixed(2)}`);

    // What if financial_status === 'paid' only?
    const strictlyPaidOrders = allOrders.filter(o => o.financial_status === 'paid');
    const strictlyPaidSales = strictlyPaidOrders.reduce((sum, o) => sum + parseFloat(o.total_price || 0), 0);
    const strictlyPaidAov = strictlyPaidOrders.length > 0 ? (strictlyPaidSales / strictlyPaidOrders.length) : 0;
    console.log(`STRICTLY PAID ORDERS: Count = ${strictlyPaidOrders.length}, Total Sales = $${strictlyPaidSales.toFixed(2)}, AOV = $${strictlyPaidAov.toFixed(2)}`);

  } catch (err) {
    console.error("Error during Shopify diagnostic fetch:", err);
  } finally {
    db.close();
  }
});
