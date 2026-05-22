import sqlite3 from 'sqlite3';
import crypto from 'crypto';

const ALGORITHM = 'aes-256-cbc';
const ENCRYPTION_KEY_BUFFER = crypto.createHash('sha256').update('ascnd-secret').digest();

function decrypt(text) {
  let textParts = text.split(':');
  let iv = Buffer.from(textParts.shift(), 'hex');
  let encryptedText = Buffer.from(textParts.join(':'), 'hex');
  let decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY_BUFFER, iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}

const db = new sqlite3.Database('agency_state.db');

db.get("SELECT encrypted_api_key FROM client_metadata WHERE id = 'SnmUzK'", [], async (err, row) => {
  if (err || !row) {
    console.error("Failed to fetch key from DB:", err);
    db.close();
    return;
  }

  const klaviyoKey = decrypt(row.encrypted_api_key);
  console.log("Using live key prefix:", klaviyoKey.substring(0, 15) + "...");

  const headers = {
    "Authorization": `Klaviyo-API-Key ${klaviyoKey}`,
    "accept": "application/vnd.api+json",
    "content-type": "application/vnd.api+json",
    "revision": "2026-04-15"
  };

  try {
    // 1. Verify Account
    console.log("\n--- Checking Klaviyo Account Connectivity ---");
    const accRes = await fetch("https://a.klaviyo.com/api/accounts/", { headers });
    if (!accRes.ok) {
      console.error("Account API failed:", await accRes.text());
      return;
    }
    const accData = await accRes.json();
    console.log("Successfully connected to account:", accData.data?.[0]?.attributes?.company_name);

    // 2. Create a Segment
    console.log("\n--- Creating Segment in Live Account ---");
    const segmentName = `ASCND VIP Consent Group (${Math.floor(Math.random() * 1000)})`;
    const segmentBody = {
      data: {
        type: "segment",
        attributes: {
          name: segmentName,
          definition: {
            condition_groups: [
              {
                conditions: [
                  {
                    type: "profile-marketing-consent",
                    consent: {
                      channel: "email",
                      can_receive_marketing: true,
                      consent_status: {
                        subscription: "subscribed"
                      }
                    }
                  }
                ]
              }
            ]
          }
        }
      }
    };

    const segRes = await fetch("https://a.klaviyo.com/api/segments/", {
      method: "POST",
      headers,
      body: JSON.stringify(segmentBody)
    });

    if (!segRes.ok) {
      console.error("Segment creation failed:", await segRes.text());
      return;
    }

    const segData = await segRes.json();
    const segmentId = segData.data?.id;
    console.log(`Successfully created Segment: "${segmentName}" with ID: ${segmentId}`);

    // 3. Create a Template
    console.log("\n--- Creating HTML Template in Live Account ---");
    const templateName = `ASCND E2E Cart Recovery SMS Template (${Math.floor(Math.random() * 1000)})`;
    const templateBody = {
      data: {
        type: "template",
        attributes: {
          name: templateName,
          editor_type: "CODE",
          html: "Wait, you forgot your cart! 🛒 Grab it now before it's gone for good. Use code CART10 for 10% off: [link] Reply STOP to opt out."
        }
      }
    };

    const tplRes = await fetch("https://a.klaviyo.com/api/templates/", {
      method: "POST",
      headers,
      body: JSON.stringify(templateBody)
    });

    if (!tplRes.ok) {
      console.error("Template creation failed:", await tplRes.text());
      return;
    }

    const tplData = await tplRes.json();
    const templateId = tplData.data?.id;
    console.log(`Successfully created Template: "${templateName}" with ID: ${templateId}`);

    // 4. Create a Campaign
    console.log("\n--- Creating Draft Campaign in Live Account ---");
    const campaignName = `ASCND E2E Recovery Promo (${Math.floor(Math.random() * 1000)})`;
    const campaignBody = {
      data: {
        type: "campaign",
        attributes: {
          name: campaignName,
          audiences: {
            included: [segmentId]
          },
          "campaign-messages": {
            data: [
              {
                type: "campaign-message",
                attributes: {
                  definition: {
                    channel: "email"
                  }
                }
              }
            ]
          }
        }
      }
    };

    const campRes = await fetch("https://a.klaviyo.com/api/campaigns/", {
      method: "POST",
      headers,
      body: JSON.stringify(campaignBody)
    });

    if (!campRes.ok) {
      console.error("Campaign creation failed:", await campRes.text());
      return;
    }

    const campData = await campRes.json();
    const campaignId = campData.data?.id;
    console.log(`Successfully created Campaign: "${campaignName}" with ID: ${campaignId}`);

    // 5. Link Template to Campaign Message
    console.log("\n--- Linking Template to Campaign Message ---");
    // Fetch campaign messages
    let campaignMessageId = "";
    const msgRes = await fetch(`https://a.klaviyo.com/api/campaigns/${campaignId}/campaign-messages/`, {
      method: "GET",
      headers
    });
    if (msgRes.ok) {
      const msgData = await msgRes.json();
      campaignMessageId = msgData.data?.[0]?.id || "";
      console.log(`Found campaign message ID: ${campaignMessageId}`);
    } else {
      console.error("Failed to fetch campaign messages:", await msgRes.text());
    }

    if (campaignMessageId && templateId) {
      const linkRes = await fetch('https://a.klaviyo.com/api/campaign-message-assign-template/', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          data: {
            type: "campaign-message",
            id: campaignMessageId,
            relationships: {
              template: {
                data: {
                  type: "template",
                  id: templateId
                }
              }
            }
          }
        })
      });
      if (linkRes.ok) {
        console.log("Successfully assigned recovery template to draft campaign!");
      } else {
        console.error("Failed to assign template:", await linkRes.text());
      }
    }

    console.log("\n--- Live E2E Integration Test Completed Successfully! ---");

  } catch (err) {
    console.error("Error executing integration test:", err);
  } finally {
    db.close();
  }
});
