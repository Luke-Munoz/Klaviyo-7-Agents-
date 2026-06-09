async function test() {
  console.log("Fetching http://localhost:3000/api/knowledge...");
  try {
    const res = await fetch('http://localhost:3000/api/knowledge');
    const data = await res.json();
    console.log("JSON response:", JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Fetch failed:", err);
  }
}

test();
