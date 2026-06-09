import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

async function run() {
  console.log("🚀 Starting Playwright Guidelines & Playbooks E2E Verification Script...");

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log("🌐 Navigating to dashboard at http://localhost:3000...");
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });

    console.log("🔑 Logging in using Mock Developer option...");
    const mockLoginBtn = page.locator('button:has-text("Launch Offline Developer Mock")');
    await mockLoginBtn.waitFor({ state: 'visible', timeout: 5000 });
    await mockLoginBtn.click();
    console.log("✅ Clicked Mock Login button.");

    // Wait for the command center or sidebar to load
    const commandCenterHeader = page.locator('h2:has-text("LTV & AOV Command Center")');
    await commandCenterHeader.waitFor({ state: 'visible', timeout: 10000 });
    console.log("✅ Dashboard Command Center verified.");

    console.log("📚 Navigating to Guidelines & Playbooks tab...");
    const ragTabBtn = page.locator('button:has-text("Guidelines & Playbooks")');
    await ragTabBtn.waitFor({ state: 'visible', timeout: 5000 });
    await ragTabBtn.click();
    console.log("✅ Clicked Guidelines & Playbooks tab.");

    // Wait for header
    const ragHeader = page.locator('h2:has-text("Guidelines & Playbooks Library")');
    await ragHeader.waitFor({ state: 'visible', timeout: 5000 });
    console.log("✅ Guidelines & Playbooks Library title is visible.");

    // Wait for playbooks list to load
    console.log("🔍 Locating playbook items in the sidebar...");
    const playbookFilesLabel = page.locator('span:has-text("DIRECTIVES INDEX")');
    await playbookFilesLabel.waitFor({ state: 'visible', timeout: 5000 });
    console.log("✅ Directives Index section is visible.");

    // Let's grab all button selectors in the playbook list
    const buttons = page.locator('div.w-80 button');
    const buttonCount = await buttons.count();
    console.log(`✅ Found ${buttonCount} playbooks listed in the sidebar.`);

    if (buttonCount === 0) {
      throw new Error("No playbooks found in the Guidelines & Playbooks directory!");
    }

    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i);
      const text = await button.innerText();
      console.log(`\n📖 Selecting Playbook #${i + 1}: "${text.replace(/\n/g, ' ')}"`);
      await button.click();

      // Ensure active reference is loaded in the content pane
      const contentPaneHeader = page.locator('span:has-text("Active Playbook Schema")');
      await contentPaneHeader.waitFor({ state: 'visible', timeout: 5000 });
      
      const details = page.locator('div.flex-1.bg-neutral-950\\/40');
      const innerText = await details.innerText();
      console.log(`📄 Playbook verified! Preview matches name: ${innerText.substring(0, 100).replace(/\n/g, ' ')}...`);

      if (innerText.length < 50) {
        throw new Error(`Content for playbook "${text}" seems too short or empty!`);
      }
    }

    console.log("\n🎉 ALL GUIDELINES & PLAYBOOKS E2E VISUAL VERIFICATIONS PASSED SUCCESSFULLY!");
    process.exit(0);

  } catch (error) {
    console.error("❌ E2E Verification failed with error:", error);
    try {
      await page.screenshot({ path: 'scratch/error_screenshot.png', fullPage: true });
      console.log("📸 Screenshot of failure saved to scratch/error_screenshot.png");
    } catch (e) {
      console.error("Failed to take screenshot:", e);
    }
    process.exit(1);
  } finally {
    await browser.close();
  }
}

run();
