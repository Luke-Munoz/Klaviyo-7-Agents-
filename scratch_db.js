async function runTest() {
  console.log("=== STARTING LIVE AUDIT ENDPOINT TEST ===");

  const payload = {
    workspaceToken: "mock-google-workspace-token-luke",
    clientId: "SnmUzK"
  };

  console.log("Sending payload to /api/run-audit:", JSON.stringify(payload, null, 2));

  try {
    const response = await fetch("http://localhost:3000/api/run-audit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-client-id": "SnmUzK"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      console.error("Server returned an error status:", response.status, await response.text());
      return;
    }

    const data = await response.json();
    console.log("=== RECEIVED RESPONSE ===");
    console.log(JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Failed to connect to the local server:", err);
  }
}

runTest();
