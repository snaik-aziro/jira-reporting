// Test script that exactly mimics server.js code
const axios = require('axios');

const AUTH_TOKEN = "Basic c25haWtAYXppcm8uY29tOkFUQVRUM3hGZkdGMEFIajZwLVJBcWpXY2hnTDFzSTc2Tks4NFctMmM0c0lMRUFITENVbm1kakg3d2xjenJDLURVUlBqWUZmbEVBSk5GZkx0bVZsTTNuc0JCWl9JNmNoWF9LWEx6eF9YdWhNSndSaE1uV0dBWHZxeHJRUl9EQ3p4blFNVUdyY2VNaW0tc3NReDFVZG0wc1dQMEg5NnBNZ1dRdWFJc29HbGxqbXdfVXNqQVAxd3IyVT1CNjAzQkVEQg==";
const JIRA_API_URL = "https://aziro-team-mo7el3ev.atlassian.net/rest/api/2/issue";
const PROJECT_ID = "10000";
const ISSUETYPE_ID = "10005";

async function test() {
    const summary = "Test from server code replica";
    const projectField = { "id": PROJECT_ID };
    
    const payload = {
        "fields": {
            "issuetype": { "id": ISSUETYPE_ID },
            "project": projectField,
            "summary": summary
        }
    };
    
    const data = JSON.stringify(payload);
    
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': AUTH_TOKEN
    };

    try {
        const axiosInstance = axios.create();
        const response = await axiosInstance.post(JIRA_API_URL, data, { 
            headers,
            maxBodyLength: Infinity,
            maxContentLength: Infinity
        });
        
        console.log('✅ SUCCESS!');
        console.log('Ticket:', response.data.key);
        console.log('Response:', JSON.stringify(response.data, null, 2));
    } catch (error) {
        console.log('❌ ERROR:', error.response?.status);
        console.log('Response:', JSON.stringify(error.response?.data, null, 2));
    }
}

test();

