import sqlite3 from 'sqlite3';
import crypto from 'crypto';
import "dotenv/config";

const ALGORITHM = 'aes-256-cbc';
const ENCRYPTION_KEY_BUFFER = process.env.ENCRYPTION_KEY 
  ? Buffer.from(process.env.ENCRYPTION_KEY, 'hex') 
  : crypto.createHash('sha256').update('ascnd-secret').digest();

function encrypt(text) {
  let iv = crypto.randomBytes(16);
  let cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY_BUFFER, iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

const keyToStore = "pk_SnmUzK_28df7971633c0d3e166ff04ebb0ae99fdf".trim();
const encryptedKey = encrypt(keyToStore);

const db = new sqlite3.Database('agency_state.db');

db.serialize(() => {
  db.run("UPDATE client_metadata SET encrypted_api_key = ?, updated_at = ?", [encryptedKey, new Date().toISOString()], (err) => {
    if (err) {
      console.error("Error updating key:", err);
    } else {
      console.log("Successfully updated ALL API keys in client_metadata using the current .env ENCRYPTION_KEY!");
    }
  });
});

db.close();
