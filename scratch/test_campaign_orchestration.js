import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

async function run() {
  console.log("🚀 Starting Playwright E2E Campaign Orchestration Test...");

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    // Navigate and Login
    console.log("🌐 Navigating to http://localhost:3000...");
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });

    console.log("🔑 Logging in as Offline Developer Mock...");
    const mockLoginBtn = page.locator('button:has-text("Launch Offline Developer Mock")');
    await mockLoginBtn.waitFor({ state: 'visible', timeout: 5000 });
    await mockLoginBtn.click();

    // Select Bar and Bar Brand (VHzQxG)
    console.log("🏢 Selecting 'Bar and Bar' brand in the header dropdown...");
    const brandSelect = page.locator('header select');
    await brandSelect.waitFor({ state: 'visible' });
    await brandSelect.selectOption('VHzQxG');
    console.log("✅ Selected 'Bar and Bar'.");

    // Open Agent Chat
    console.log("💬 Opening 'Agent Network Chat' tab...");
    const chatTabBtn = page.locator('button:has-text("Agent Network Chat")');
    await chatTabBtn.click();

    // Ensure Team Collaboration is active
    const teamAgentBtn = page.locator('button:has-text("Team Collaboration")');
    await teamAgentBtn.waitFor({ state: 'visible' });
    await teamAgentBtn.click();
    console.log("✅ Team Collaboration context verified.");

    // Submit Campaign Prompt
    const promptText = "I need a 4 email campaign for why bar and bar is better then kitsch";
    console.log(`✉️ Sending prompt: "${promptText}"`);
    const chatInput = page.locator('input[placeholder*="Submit a high-ticket campaign goal"]');
    await chatInput.fill(promptText);
    const sendBtn = page.locator('button:has-text("Send")');
    await sendBtn.click();

    console.log("⏳ Waiting for multi-agent campaign staging sequence response...");
    const fallbackHeader = page.locator('text=E2E Standalone Campaign Staging Transcript').first();
    
    // Wait for the specific text element to be visible
    try {
      await fallbackHeader.waitFor({ state: 'visible', timeout: 25000 });
      console.log("✅ Chat window campaign response is active.");
    } catch (err) {
      console.log("⚠️ Did not find transcript header, taking screenshot and dumping HTML...");
      await page.screenshot({ path: 'scratch/chat_timeout_screenshot.png', fullPage: true });
      const bodyHtml = await page.evaluate(() => document.body.innerHTML);
      console.log(bodyHtml.substring(0, 1000));
      throw new Error("Chat response timeout");
    }

    const replyText = await page.locator('body').innerText();
    
    // Assert no Flow triggers or splits in response
    if (replyText.includes("metric_started_checkout") || replyText.includes("Checkout abandonment") || replyText.includes("1.2x AOV")) {
      throw new Error("Regression: The campaign response contains hardcoded Flow splits/triggers!");
    }
    console.log("✅ Verified response has NO trigger-based cart flow logic.");
    
    // Assert campaign specific elements
    if (!replyText.includes("4-email") && !replyText.includes("4 email") && !replyText.includes("Standalone Multi-Email Sequence")) {
      throw new Error("Regression: The campaign response does not mention the 4-email standalone sequence.");
    }
    console.log("✅ Verified response contains standalone campaign parameters.");

    // Verify strategist brief file creation in filesystem
    const briefsDir = path.join(process.cwd(), "google_workspace", "design_team", "briefs");
    if (!fs.existsSync(briefsDir)) {
      throw new Error("Error: google_workspace/design_team/briefs/ directory was not created.");
    }
    
    const files = fs.readdirSync(briefsDir);
    console.log(`📁 Files in briefs directory: ${JSON.stringify(files)}`);
    const briefFile = files.find(f => f.startsWith("bar_and_bar_") && f.endsWith("_brief.md"));
    if (!briefFile) {
      throw new Error("Error: Strategic brief markdown file was not generated for the Bar and Bar campaign!");
    }
    console.log(`✅ Verified strategist brief file created: ${briefFile}`);

    // Verify brand folder email brief creation
    const brandBriefsDir = path.join(process.cwd(), "google_workspace", "bar_and_bar", "email");
    if (!fs.existsSync(brandBriefsDir)) {
       throw new Error("Error: google_workspace/bar_and_bar/email/ directory was not created.");
    }
    const brandFiles = fs.readdirSync(brandBriefsDir);
    console.log(`📁 Files in brand email briefs directory: ${JSON.stringify(brandFiles)}`);
    const brandBriefFile = brandFiles.find(f => f.endsWith("_brief.md"));
    if (!brandBriefFile) {
       throw new Error("Error: Brand-specific brief markdown file was not generated!");
    }
    console.log(`✅ Verified brand-specific brief file created: ${brandBriefFile}`);

    console.log("\n🎉 ALL E2E CAMPAIGN STAGING TESTS PASSED SUCCESSFULLY WITH ZERO REGRESSIONS!");
    process.exit(0);

  } catch (error) {
    console.error("❌ E2E Campaign Orchestration Test failed:", error);
    try {
      await page.screenshot({ path: 'scratch/error_screenshot_campaign.png', fullPage: true });
      console.log("📸 Screenshot saved to scratch/error_screenshot_campaign.png");
    } catch (e) {
      console.error("Failed to take screenshot:", e);
    }
    process.exit(1);
  } finally {
    await browser.close();
  }
}

run();
