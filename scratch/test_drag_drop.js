import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

async function run() {
  console.log("🚀 Starting Playwright E2E Verification Script...");
  
  // Create mock brand files
  const mockCsvPath = path.resolve('scratch/mock_brand_guidelines.csv');
  const mockPdfPath = path.resolve('scratch/mock_brand_guidelines.pdf');
  
  if (!fs.existsSync('scratch')) {
    fs.mkdirSync('scratch', { recursive: true });
  }
  
  fs.writeFileSync(mockCsvPath, "Metric,Threshold,BrandVoice\nAOV,135,Premium and elegant\nForbidden,cheap/buy/guarantee,Affordable/invest/absolute assurance\n");
  fs.writeFileSync(mockPdfPath, "%PDF-1.4 ... Mock PDF Content for Brand Guidelines ... ASCND Digital Core 2026");
  
  console.log(`📝 Generated mock files at:\n - ${mockCsvPath}\n - ${mockPdfPath}`);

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

    console.log("🏢 Selecting 'ASCND Digital' brand...");
    const brandSelect = page.locator('header select');
    await brandSelect.waitFor({ state: 'visible' });
    await brandSelect.selectOption('SnmUzK');
    console.log("✅ Selected 'ASCND Digital'.");

    console.log("💬 Opening Agent Network Chat tab...");
    const chatTabBtn = page.locator('button:has-text("Agent Network Chat")');
    await chatTabBtn.waitFor({ state: 'visible' });
    await chatTabBtn.click();
    console.log("✅ Clicked Agent Network Chat tab.");

    // Verify Drag & Drop File Dropper renders perfectly
    console.log("🔍 Verifying Drag & Drop File Dropper UI components...");
    const dropperText = page.locator('p:has-text("Drop new brand guidelines or copywriting assets")');
    await dropperText.waitFor({ state: 'visible', timeout: 5000 });
    console.log("✅ Drag & Drop Dropper Text is visible.");

    const uploadCloudIcon = page.locator('div.border-dashed svg').first();
    await uploadCloudIcon.waitFor({ state: 'visible' });
    console.log("✅ Upload icon renders correctly.");

    const chooseFileBtn = page.locator('button:has-text("Choose File")');
    await chooseFileBtn.waitFor({ state: 'visible' });
    console.log("✅ 'Choose File' button renders correctly.");

    // Test dropping/uploading a mock CSV file
    console.log("📥 Simulating CSV file upload...");
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles(mockCsvPath);
    console.log("✅ Set input files to mock CSV.");

    // Wait for upload success message
    const uploadSuccessAlert = page.locator('text=Asset "mock_brand_guidelines.csv" ingested successfully!').first();
    await uploadSuccessAlert.waitFor({ state: 'visible', timeout: 10000 });
    console.log("✅ CSV upload success alert captured!");

    // Wait for injected AI system response in chat
    console.log("🤖 Verifying AI Node message block in chat layout...");
    const aiResponseText = page.locator('text=mock_brand_guidelines.csv').first();
    await aiResponseText.waitFor({ state: 'visible', timeout: 10000 });
    console.log("✅ Injected AI Node Response for CSV successfully rendered.");

    // Test dropping/uploading a mock PDF file
    console.log("📥 Simulating PDF file upload...");
    await fileInput.setInputFiles(mockPdfPath);
    console.log("✅ Set input files to mock PDF.");

    // Wait for upload success message for PDF
    const uploadSuccessAlertPdf = page.locator('text=Asset "mock_brand_guidelines.pdf" ingested successfully!').first();
    await uploadSuccessAlertPdf.waitFor({ state: 'visible', timeout: 10000 });
    console.log("✅ PDF upload success alert captured!");

    const aiResponseTextPdf = page.locator('text=mock_brand_guidelines.pdf').first();
    await aiResponseTextPdf.waitFor({ state: 'visible', timeout: 10000 });
    console.log("✅ Injected AI Node Response for PDF successfully rendered.");

    console.log("\n🎉 ALL E2E VERIFICATIONS PASSED SUCCESSFULLY!");
    process.exit(0);

  } catch (error) {
    console.error("❌ E2E Verification failed with error:", error);
    // Take a screenshot of the error if possible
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
