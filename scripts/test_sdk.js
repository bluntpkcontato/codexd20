const { google } = require('@ai-sdk/google');
const { generateText } = require('ai');
const fs = require('fs');
const path = require('path');

// Helper to load env variables from .env.local
function loadEnv() {
  try {
    const envPath = path.join(__dirname, '../.env.local');
    const content = fs.readFileSync(envPath, 'utf-8');
    content.split('\n').forEach(line => {
      const parts = line.split('=');
      if (parts.length >= 2) {
        const key = parts[0].trim();
        const val = parts.slice(1).join('=').trim();
        process.env[key] = val;
      }
    });
  } catch (e) {
    console.error("Error reading .env.local file:", e);
  }
}

async function main() {
  loadEnv();
  console.log("GOOGLE_GENERATIVE_AI_API_KEY prefix:", process.env.GOOGLE_GENERATIVE_AI_API_KEY ? process.env.GOOGLE_GENERATIVE_AI_API_KEY.substring(0, 10) : "not set");
  
  try {
    const { text } = await generateText({
      model: google('gemini-1.5-flash'),
      prompt: 'Responda "Olá do Gemini!" em português.',
    });
    console.log("Success! Response:", text);
  } catch (e) {
    console.error("Error generating text:", e);
  }
}

main();
