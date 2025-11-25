// server.js - Simplified and Fixed

const express = require('express');
const axios = require('axios');

const app = express();
const PORT = 9090;

// --- Configuration ---
// AUTH_TOKEN should be: "Basic " + base64(email:api_token)
// Example: If email is "snaik@aziro.com" and API token is "ATATT3x...", 
// then: AUTH_TOKEN = "Basic " + Buffer.from("snaik@aziro.com:ATATT3x...").toString('base64')
// 
// To generate: echo -n "your-email@aziro.com:your-api-token" | base64
// Then add "Basic " prefix
const AUTH_TOKEN = "Basic c25haWtAYXppcm8uY29tOkFUQVRUM3hGZkdGMEFIajZwLVJBcWpXY2hnTDFzSTc2Tks4NFctMmM0c0lMRUFITENVbm1kakg3d2xjenJDLURVUlBqWUZmbEVBSk5GZkx0bVZsTTNuc0JCWl9JNmNoWF9LWEx6eF9YdWhNSndSaE1uV0dBWHZxeHJRUl9EQ3p4blFNVUdyY2VNaW0tc3NReDFVZG0wc1dQMEg5NnBNZ1dRdWFJc29HbGxqbXdfVXNqQVAxd3IyVT1CNjAzQkVEQg==";
const JIRA_API_URL = "https://aziro-team-mo7el3ev.atlassian.net/rest/api/2/issue";
// Use project key (e.g., "ECS") instead of numeric ID - more reliable
const PROJECT_KEY = "ECS";  // Project key from ticket IDs like ECS-31
const PROJECT_ID = "10000";  // Project ID confirmed via API
// Available issue types in ECS project:
// - Epic (ID: 10001)
// - Subtask (ID: 10002)
// - Task (ID: 10003)
// - Story (ID: 10004)
// - Bug (ID: 10005) <- Using this for test failures
const ISSUETYPE_ID = "10005";  // Bug issue type ID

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
    // Use project ID directly (more reliable for API)
    const projectField = { "id": PROJECT_ID };
    
    // Use issue type ID for Bug (10005) - confirmed via API
    // Match the exact format that works with direct curl
    const payload = {
        "fields": {
            "issuetype": { "id": ISSUETYPE_ID },  // Bug ID: 10005
            "project": projectField,
            "summary": summary
        }
    };
    
    // Only add description if provided (don't add empty string)
    if (description && description.trim()) {
        payload.fields.description = description;
    }
    
    // Stringify payload to match the working test exactly
    const data = JSON.stringify(payload);
    
    // Debug: Log the request payload
    console.log("Creating issue with payload:", data);

    // Use axios.post directly - pass stringified data (matches working test)
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': AUTH_TOKEN
    };

    try {
        // Create a fresh axios instance to avoid any global config interference
        const axiosInstance = axios.create();
        // Pass stringified data - this matches the working axios.post() test
        const response = await axiosInstance.post(JIRA_API_URL, data, { 
            headers,
            maxBodyLength: Infinity,
            maxContentLength: Infinity
        });
        // Extract ticket key and URL from successful response
        const responseData = response.data;
        const ticketKey = responseData.key || null;
        const ticketUrl = ticketKey ? `https://aziro-team-mo7el3ev.atlassian.net/browse/${ticketKey}` : null;
        
        return { 
            status: response.status, 
            body: JSON.stringify({
                ...responseData,
                key: ticketKey,
                url: ticketUrl
            })
        };
    } catch (error) {
        if (error.response) {
            const errorData = error.response.data;
            const errorMessage = errorData.errorMessages?.[0] || errorData.message || 'Unknown error';
            console.error("Jira API Error:", error.response.status, errorData);
            
            // Return more detailed error information
            return { 
                status: error.response.status, 
                body: JSON.stringify({
                    error: errorMessage,
                    errorMessages: errorData.errorMessages || [],
                    errors: errorData.errors || {},
                    statusCode: error.response.status
                })
            };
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
    console.log(`Request body:`, JSON.stringify({ summary, description: description ? description.substring(0, 50) + "..." : null }, null, 2));
    
    try {
        const { status, body } = await createJiraIssue(summary, description);
        console.log(`Response status: ${status}`);
        res.status(status).send(body);
    } catch (error) {
        console.error('Endpoint error:', error);
        res.status(500).json({ error: 'Internal server error', details: error.message });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Jira Ticket Server running on http://localhost:${PORT}`);
    console.log(`   POST endpoint: http://localhost:${PORT}/create-jira-issue`);
    console.log(`   Ready to create Jira issues!`);
});
