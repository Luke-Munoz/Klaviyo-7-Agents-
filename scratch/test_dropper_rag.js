import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

async function run() {
  console.log("🚀 Starting Playwright Brand Dropper RAG Verification Script...");

  const mockCsvPath = path.resolve('scratch/mock_brand_guidelines.csv');
  fs.writeFileSync(mockCsvPath, "Metric,Threshold,BrandVoice\nAOV,135,ASCND Digital guidelines and premium criteria\n");

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log("🌐 Navigating to dashboard at http://localhost:3000...");
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });

    console.log("🔑 Logging in...");
    const mockLoginBtn = page.locator('button:has-text("Launch Offline Developer Mock")');
    await mockLoginBtn.waitFor({ state: 'visible', timeout: 5000 });
    await mockLoginBtn.click();

    console.log("🏢 Selecting 'ASCND Digital' brand...");
    const brandSelect = page.locator('header select');
    await brandSelect.waitFor({ state: 'visible' });
    await brandSelect.selectOption('SnmUzK');
    console.log("✅ Selected 'ASCND Digital'.");

    console.log("💬 Opening Agent Network Chat tab...");
    const chatTabBtn = page.locator('button:has-text("Agent Network Chat")');
    await chatTabBtn.waitFor({ state: 'visible' });
    await chatTabBtn.click();

    console.log("📥 Ingesting file via the brand file dropper...");
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles(mockCsvPath);
    console.log("✅ File dropped successfully.");

    // Wait for upload success alert
    const uploadSuccessAlert = page.locator('text=Asset "mock_brand_guidelines.csv" ingested successfully!').first();
    await uploadSuccessAlert.waitFor({ state: 'visible', timeout: 15000 });
    console.log("✅ Dropper success alert captured!");

    // Wait for the filesystem write to be processed by the server
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Verify file exists in knowledge/ascnd_digital/
    const targetRagPath = path.join(process.cwd(), "knowledge", "ascnd_digital", "mock_brand_guidelines.csv");
    console.log(`🔍 Checking filesystem for: ${targetRagPath}...`);
    if (fs.existsSync(targetRagPath)) {
      console.log("✅ SUCCESS: Brand guideline file was automatically copied to the brand RAG knowledge subfolder!");
    } else {
      throw new Error("FAIL: Brand guideline was NOT copied to the RAG knowledge subfolder!");
    }

    console.log("\n🎉 ALL BRAND DROP RAG ROUTING VERIFICATIONS PASSED SUCCESSFULLY!");
    process.exit(0);

  } catch (error) {
    console.error("❌ E2E Dropper RAG Verification failed with error:", error);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

run();
