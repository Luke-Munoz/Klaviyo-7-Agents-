import sqlite3 from 'sqlite3';
import crypto from 'crypto';

const ALGORITHM = 'aes-256-cbc';
const ENCRYPTION_KEY_BUFFER = crypto.createHash('sha256').update('ascnd-secret').digest();

function encrypt(text) {
  let iv = crypto.randomBytes(16);
  let cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY_BUFFER, iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

function decrypt(text) {
  let textParts = text.split(':');
  let iv = Buffer.from(textParts.shift(), 'hex');
  let encryptedText = Buffer.from(textParts.join(':'), 'hex');
  let decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY_BUFFER, iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}

const keyToStore = "pk_SnmUzK_28df7971633c0d3e166ff04ebb0ae99fdf".trim();
const encryptedKey = encrypt(keyToStore);

const db = new sqlite3.Database('agency_state.db');
db.run("UPDATE client_metadata SET encrypted_api_key = ?, updated_at = ? WHERE id = 'SnmUzK'", [encryptedKey, new Date().toISOString()], (err) => {
  if (err) {
    console.error("Error updating key:", err);
  } else {
    console.log("Successfully updated API key for client SnmUzK!");
    // Query it back to double check
    db.all("SELECT id, klaviyo_account_id, company_name, encrypted_api_key FROM client_metadata WHERE id = 'SnmUzK'", [], (err2, rows) => {
      if (err2) {
        console.error("Error querying after update:", err2);
      } else {
        for (const row of rows) {
          console.log(`CONFIRMED DECRYPTED KEY: '${decrypt(row.encrypted_api_key)}'`);
        }
      }
      db.close();
    });
  }
});
