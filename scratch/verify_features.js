// Node.js verification script to test AOV & LTV Velocity Dashboard endpoints and One-Click Deployer

const BASE_URL = 'http://localhost:3000';
const CLIENT_ID = 'mock-id-123';

async function testSyncOrders() {
  console.log(`\n======================================================`);
  console.log(`TESTING: POST /api/shopify/sync-orders`);
  console.log(`======================================================`);
  const res = await fetch(`${BASE_URL}/api/shopify/sync-orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ clientId: CLIENT_ID })
  });
  const data = await res.json();
  console.log(`Status: ${res.status}`);
  console.log(`Response:`, JSON.stringify(data, null, 2));
  return res.ok;
}

async function testAnalytics() {
  console.log(`\n======================================================`);
  console.log(`TESTING: GET /api/shopify/analytics`);
  console.log(`======================================================`);
  const res = await fetch(`${BASE_URL}/api/shopify/analytics?clientId=${CLIENT_ID}`);
  const data = await res.json();
  console.log(`Status: ${res.status}`);
  console.log(`Response:`, JSON.stringify(data, null, 2));
  return res.ok;
}

async function testLifecycleDeployer() {
  console.log(`\n======================================================`);
  console.log(`TESTING: POST /api/shopify/initialize-lifecycle`);
  console.log(`======================================================`);
  const res = await fetch(`${BASE_URL}/api/shopify/initialize-lifecycle`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ clientId: CLIENT_ID, workspaceToken: 'mock-drive-token' })
  });
  const data = await res.json();
  console.log(`Status: ${res.status}`);
  // Truncate some copy strings for readable output
  if (data.drafts) {
    data.drafts = data.drafts.map(d => ({ ...d, copy: d.copy.substring(0, 150) + "..." }));
  }
  console.log(`Response:`, JSON.stringify(data, null, 2));
  return res.ok;
}

async function main() {
  try {
    const syncOk = await testSyncOrders();
    if (!syncOk) throw new Error("Sync Orders failed.");

    const analOk = await testAnalytics();
    if (!analOk) throw new Error("Analytics failed.");

    const deployOk = await testLifecycleDeployer();
    if (!deployOk) throw new Error("Lifecycle Deployer failed.");

    console.log(`\n🎉 Verification Completed Successfully! All Endpoints Are Fully Operational!`);
  } catch (err) {
    console.error(`\n❌ Verification Failed:`, err.message);
    process.exit(1);
  }
}

main();
