#!/usr/bin/env node
/**
 * Helper script to generate Jira Basic Auth Token
 * 
 * Usage:
 *   node generate-auth-token.js your-email@aziro.com your-api-token
 * 
 * Or set environment variables:
 *   export JIRA_EMAIL="your-email@aziro.com"
 *   export JIRA_API_TOKEN="your-api-token"
 *   node generate-auth-token.js
 */

const email = process.argv[2] || process.env.JIRA_EMAIL;
const apiToken = process.argv[3] || process.env.JIRA_API_TOKEN;

if (!email || !apiToken) {
    console.error("❌ Error: Email and API token required");
    console.error("");
    console.error("Usage:");
    console.error("  node generate-auth-token.js your-email@aziro.com your-api-token");
    console.error("");
    console.error("Or set environment variables:");
    console.error("  export JIRA_EMAIL='your-email@aziro.com'");
    console.error("  export JIRA_API_TOKEN='your-api-token'");
    console.error("  node generate-auth-token.js");
    console.error("");
    console.error("To get your API token:");
    console.error("  1. Go to: https://id.atlassian.com/manage-profile/security/api-tokens");
    console.error("  2. Click 'Create API token'");
    console.error("  3. Copy the token");
    process.exit(1);
}

// Generate base64 encoded string
const credentials = `${email}:${apiToken}`;
const base64Credentials = Buffer.from(credentials).toString('base64');
const authToken = `Basic ${base64Credentials}`;

console.log("");
console.log("═══════════════════════════════════════════════════════════");
console.log("🔐 Jira Authentication Token Generator");
console.log("═══════════════════════════════════════════════════════════");
console.log("");
console.log("Email:", email);
console.log("API Token:", apiToken.substring(0, 20) + "...");
console.log("");
console.log("Generated AUTH_TOKEN:");
console.log("───────────────────────────────────────────────────────────");
console.log(authToken);
console.log("───────────────────────────────────────────────────────────");
console.log("");
console.log("📝 Copy the AUTH_TOKEN above and paste it into server.js");
console.log("   Replace the AUTH_TOKEN constant on line 16");
console.log("");
console.log("═══════════════════════════════════════════════════════════");
console.log("");

