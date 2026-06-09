import { chromium } from 'playwright';

async function run() {
  console.log("🚀 Starting Playwright Compliance Sandbox E2E Verification Script...");

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log("🌐 Navigating to dashboard at http://localhost:3000...");
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });

    console.log("🔑 Logging in as Offline Developer Mock...");
    const mockLoginBtn = page.locator('button:has-text("Launch Offline Developer Mock")');
    await mockLoginBtn.waitFor({ state: 'visible', timeout: 5000 });
    await mockLoginBtn.click();

    console.log("🛡️ Opening Compliance Vault tab...");
    const complianceTabBtn = page.locator('button:has-text("Compliance Vault")');
    await complianceTabBtn.waitFor({ state: 'visible' });
    await complianceTabBtn.click();

    // Verify Compliance Tab has loaded
    console.log("🔍 Checking Compliance Vault title...");
    const tabHeader = page.locator('h2:has-text("Compliance & Deliverability Vault")');
    await tabHeader.waitFor({ state: 'visible' });
    console.log("✅ Compliance Vault page active!");

    // Check if Sandbox form is visible
    console.log("🔍 Verifying ad-hoc copy audit sandbox input fields...");
    const sandboxHeader = page.locator('h3:has-text("Ad-Hoc Copy Audit Sandbox")');
    await sandboxHeader.waitFor({ state: 'visible' });

    // Select SMS channel
    console.log("📱 Selecting SMS Channel...");
    const smsBtn = page.locator('button:has-text("SMS Message")');
    await smsBtn.click();

    // Input high-risk text copy
    console.log("✍️ Entering high-risk copy draft...");
    const textarea = page.locator('textarea[placeholder*="Enter SMS copywriting"]');
    await textarea.waitFor({ state: 'visible' });
    await textarea.fill("Get this cheap deal and buy today to secure a free gift! Absolute guarantee against spam!");

    // Enter TCPA quiet hour dispatch time (10:00 PM)
    console.log("🕒 Setting quiet-hour scheduled dispatch time to 22:00...");
    const timeInput = page.locator('input[type="time"]');
    await timeInput.waitFor({ state: 'visible' });
    await timeInput.fill("22:00");

    // Click Inspect & Audit Copy
    console.log("🔬 Triggering copywriting compliance audit...");
    const inspectBtn = page.locator('button:has-text("Inspect & Audit Copy")');
    await inspectBtn.click();

    // Verify low score or infractions flagged
    console.log("📊 Checking audit results...");
    const flagHeader = page.locator('span:has-text("Flagged Compliance Errors")');
    await flagHeader.waitFor({ state: 'visible', timeout: 5000 });

    // Verify the TCPA quiet hour violation flag
    console.log("🚨 Checking for TCPA Quiet Hours warning...");
    const tcpaWarning = page.locator('text=TCPA Quiet Hours Risk');
    await tcpaWarning.waitFor({ state: 'visible' });
    console.log("✅ TCPA Quiet Hours warning flagged correctly!");

    // Verify opt-out keyword missing flag
    console.log("🚨 Checking for missing opt-out keyword warning...");
    const optOutWarning = page.locator('text=Missing Opt-Out Instructions');
    await optOutWarning.waitFor({ state: 'visible' });
    console.log("✅ Missing opt-out keyword warning flagged correctly!");

    // Verify banned word trigger warning
    console.log("🚨 Checking for deliverability triggers (banned words)...");
    const cheapWarning = page.locator('text=Banned Deliverability Trigger: "cheap"');
    await cheapWarning.waitFor({ state: 'visible' });
    console.log("✅ Banned word 'cheap' flagged correctly!");

    // Click Auto-Sanitize & Refine Copy
    console.log("✨ Executing One-Click Auto-Sanitization & Copy Refiner...");
    const sanitizeBtn = page.locator('button:has-text("Auto-Sanitize & Refine")');
    await sanitizeBtn.click();

    // Verify the score updates to 100
    console.log("💯 Verifying updated score is 100/100...");
    const successScore = page.locator('span:has-text("100")').first();
    await successScore.waitFor({ state: 'visible' });
    console.log("✅ Compliance score successfully recovered to 100/100!");

    // Verify zero infractions flagged message
    console.log("❇️ Verifying zero infractions notification...");
    const zeroInfractions = page.locator('text=Zero Infractions Flagged');
    await zeroInfractions.waitFor({ state: 'visible' });
    console.log("✅ Zero infractions flagged after auto-sanitization!");

    // Verify refined copy contains STOP opt-out instructions
    console.log("📝 Checking sanitized copywriting text output...");
    const refinedOutputBox = page.locator('div:has-text("Reply STOP to opt out")').last();
    await refinedOutputBox.waitFor({ state: 'visible' });
    const refinedText = await refinedOutputBox.innerText();
    console.log(`💬 Sanitized Copy Output: "${refinedText.trim()}"`);

    if (refinedText.includes("Reply STOP to opt out")) {
      console.log("✅ Legal opt-out footer appended successfully!");
    } else {
      throw new Error("FAIL: Legal opt-out footer not found in output!");
    }

    // Verify banned words were swapped
    if (refinedText.includes("cheap") || refinedText.includes("buy") || refinedText.includes("free gift") || refinedText.includes("guarantee")) {
      throw new Error("FAIL: Forbidden deliverability words were NOT replaced!");
    } else {
      console.log("✅ Forbidden deliverability keywords swapped for premium alternatives successfully!");
    }

    // Verify time shifted to safe window (14:30)
    console.log("🕒 Verifying dispatch time shifted out of Quiet Hours...");
    const shiftedTime = await timeInput.inputValue();
    console.log(`🕒 New scheduled dispatch time: ${shiftedTime}`);
    if (shiftedTime === "14:30") {
      console.log("✅ Scheduled dispatch shifted to safe standard daytime window (14:30)!");
    } else {
      throw new Error(`FAIL: Scheduled time did NOT shift to 14:30, still ${shiftedTime}`);
    }

    console.log("\n🎉 ALL COMPLIANCE SANDBOX VISUAL & FUNCTIONAL VERIFICATIONS PASSED SUCCESSFULLY!");
    process.exit(0);

  } catch (error) {
    console.error("❌ E2E Compliance Sandbox Verification failed with error:", error);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

run();
