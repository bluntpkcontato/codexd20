const fs = require('fs');
const path = require('path');

function getApiKey() {
  try {
    const envPath = path.join(__dirname, '../.env.local');
    const content = fs.readFileSync(envPath, 'utf-8');
    const match = content.match(/GOOGLE_GENERATIVE_AI_API_KEY=(.*)/);
    return match ? match[1].trim() : null;
  } catch (e) {
    return null;
  }
}

async function main() {
  const key = getApiKey();
  if (!key) {
    console.log("No key found.");
    return;
  }
  
  // Test AI Studio endpoint with Bearer header
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent`;
  console.log("Testing with Bearer header...");
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: "Hello! Reply with OK if you get this." }] }]
      })
    });
    
    console.log("Status:", res.status);
    const body = await res.json();
    console.log("Response:", JSON.stringify(body, null, 2));
  } catch (e) {
    console.error("Error:", e);
  }
}

main();
