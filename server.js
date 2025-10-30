// server.js - Simplified and Fixed

const express = require('express');
const axios = require('axios');

const app = express();
const PORT = 9090;

// --- Configuration ---
const AUTH_TOKEN = "Basic c25haWtAYXppcm8uY29tOkFUQVRUM3hGZkdGMDVJSElPUTZjeC1WUTlHLVdFRGcxU0RnTU5VUlpiOXRwN1MyX3dlNHhKYy04djMwakh2djh0S0ZpUEo1Z0RPQk5MMXlWR1Y2bW5xYzNWbXVBbTFWNDNDcXdiQW1sTlVZZWVYSUYzOENTaktlMmY4SUw0bGxZMVM0Nmp4aEM1TVZuU0JxREsyREZySjRYaDAyaGI2ZDhPSzd3a3ZfSjNBcjAyUmVqeUJPYU15TT1EODE5RUUyNQ==";
const JIRA_API_URL = "https://aziro-team-mo7el3ev.atlassian.net/rest/api/2/issue";
const PROJECT_ID = "10000";
const ISSUETYPE_ID = "10001";

// Middleware with error handling
app.use(express.json({
    verify: (req, res, buf) => {
        req.rawBody = buf.toString();
    }
}));

// Error handler for malformed JSON
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && 'body' in err) {
        console.error('❌ Malformed JSON received from Jenkins');
        console.error('Raw body:', req.rawBody);
        return res.status(400).json({
            error: 'Invalid JSON',
            message: 'Use JsonOutput.toJson() in Jenkins to properly escape the payload',
            example: 'def payload = [summary: "test", description: "test"]; httpRequest(requestBody: JsonOutput.toJson(payload))'
        });
    }
    next();
});

// Core function - matches your working example
const createJiraIssue = async (summary, description) => {
    const data = JSON.stringify({
        "fields": {
            "issuetype": { "id": ISSUETYPE_ID },
            "project": { "id": PROJECT_ID },
            "summary": summary,
            "description": description || ""  // Default to empty string if not provided
        },
        "update": {}
    });

    const config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: JIRA_API_URL,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': AUTH_TOKEN,
            'Cookie': 'atlassian.xsrf.token=46577746656d97c833f4d766f58c5da4202f7ce2_lin'
        },
        data: data
    };

    try {
        const response = await axios.request(config);
        return { status: response.status, body: JSON.stringify(response.data) };
    } catch (error) {
        if (error.response) {
            console.error("Jira API Error:", error.response.status, error.response.data);
            return { status: error.response.status, body: JSON.stringify(error.response.data) };
        } else {
            console.error("Connection Error:", error.message);
            return { status: 500, body: JSON.stringify({ error: "Failed to connect to Jira", details: error.message }) };
        }
    }
};

// API endpoint
app.post('/create-jira-issue', async (req, res) => {
    const { summary, description } = req.body;

    if (!summary) {
        return res.status(400).json({ error: "Missing 'summary' in request body" });
    }

    console.log(`Creating Jira issue: "${summary}"`);
    
    const { status, body } = await createJiraIssue(summary, description);
    res.status(status).send(body);
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Jira Ticket Server running on http://localhost:${PORT}`);
    console.log(`   POST endpoint: http://localhost:${PORT}/create-jira-issue`);
    console.log(`   Ready to create Jira issues!`);
});
