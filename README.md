# 🎫 Jira Issue Creator API

Node.js server that creates Jira issues via REST API with support for summary and description.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd jira-reporting
npm install
```

### 2. Start Server
```bash
node server.js
```

Server starts on: **http://localhost:9090**

---

## 📖 API Usage

### Endpoint
```
POST http://localhost:9090/create-jira-issue
```

### Request Format

#### With Summary Only
```json
{
  "summary": "Bug: Login page not loading"
}
```

#### With Summary and Description
```json
{
  "summary": "Bug: Login page not loading",
  "description": "Order entry fails when selecting supplier."
}
```

#### Multi-line Description
```json
{
  "summary": "Bug: Login page not loading",
  "description": "Step 1: Navigate to login page\nStep 2: Enter credentials\nStep 3: Click login button\nExpected: Should login\nActual: Page freezes"
}
```

---

## 🔧 How It Works

### Description Conversion
The server automatically converts plain text descriptions to Jira's Atlassian Document Format (ADF):

**Input (Plain Text):**
```
"description": "Order entry fails when selecting supplier."
```

**Output (ADF - sent to Jira):**
```json
{
  "description": {
    "type": "doc",
    "version": 1,
    "content": [
      {
        "type": "paragraph",
        "content": [
          {
            "type": "text",
            "text": "Order entry fails when selecting supplier."
          }
        ]
      }
    ]
  }
}
```

### Multi-line Handling
Newlines (`\n`) in the description create multiple paragraphs:

**Input:**
```
"Step 1: Do this\nStep 2: Do that"
```

**Output:**
```json
{
  "content": [
    {
      "type": "paragraph",
      "content": [{"type": "text", "text": "Step 1: Do this"}]
    },
    {
      "type": "paragraph",
      "content": [{"type": "text", "text": "Step 2: Do that"}]
    }
  ]
}
```

---

## 🔌 Jenkins Integration

### Jenkins Pipeline Example

```groovy
pipeline {
    agent any
    
    stages {
        stage('Create Jira Issue') {
            steps {
                script {
                    def summary = "Build Failed: ${env.JOB_NAME} #${env.BUILD_NUMBER}"
                    def description = "Build URL: ${env.BUILD_URL}\nStatus: FAILED\nTimestamp: ${new Date()}"
                    
                    def jsonPayload = """
                    {
                        "summary": "${summary}",
                        "description": "${description}"
                    }
                    """
                    
                    def response = httpRequest(
                        url: 'http://localhost:9090/create-jira-issue',
                        httpMode: 'POST',
                        contentType: 'APPLICATION_JSON',
                        requestBody: jsonPayload
                    )
                    
                    echo "Jira Response: ${response.content}"
                }
            }
        }
    }
}
```

### Using Parameters

```groovy
parameters {
    string(name: 'ISSUE_SUMMARY', defaultValue: '', description: 'Jira issue summary')
    text(name: 'ISSUE_DESCRIPTION', defaultValue: '', description: 'Jira issue description')
}

stage('Create Jira') {
    steps {
        script {
            def jsonPayload = """
            {
                "summary": "${params.ISSUE_SUMMARY}",
                "description": "${params.ISSUE_DESCRIPTION}"
            }
            """
            
            httpRequest(
                url: 'http://localhost:9090/create-jira-issue',
                httpMode: 'POST',
                contentType: 'APPLICATION_JSON',
                requestBody: jsonPayload
            )
        }
    }
}
```

---

## 🧪 Testing

### Using cURL

#### Simple Test
```bash
curl -X POST http://localhost:9090/create-jira-issue \
  -H "Content-Type: application/json" \
  -d '{
    "summary": "Test Issue from API"
  }'
```

#### With Description
```bash
curl -X POST http://localhost:9090/create-jira-issue \
  -H "Content-Type: application/json" \
  -d '{
    "summary": "Test Issue with Description",
    "description": "This is a detailed description of the issue."
  }'
```

#### Multi-line Description
```bash
curl -X POST http://localhost:9090/create-jira-issue \
  -H "Content-Type: application/json" \
  -d '{
    "summary": "Bug Report",
    "description": "Steps to reproduce:\n1. Open app\n2. Click button\n3. Observe error\n\nExpected: Success\nActual: Failure"
  }'
```

### Using Postman

1. **Method**: POST
2. **URL**: `http://localhost:9090/create-jira-issue`
3. **Headers**: 
   - `Content-Type: application/json`
4. **Body** (raw JSON):
```json
{
  "summary": "API Test from Postman",
  "description": "Testing the Jira API integration."
}
```

---

## ⚙️ Configuration

### Server Settings (server.js)

```javascript
const PORT = 9090;                          // Server port
const AUTH_TOKEN = "Basic ...";            // Your Jira auth token
const JIRA_API_URL = "https://your-domain.atlassian.net/rest/api/2/issue";
const PROJECT_ID = "10000";                // Your project ID
const ISSUETYPE_ID = "10001";              // Your issue type ID
```

### Getting Your Configuration

#### 1. Auth Token
```bash
# Create Base64 encoded token
echo -n "your-email@example.com:your-api-token" | base64

# Add "Basic " prefix
AUTH_TOKEN = "Basic <base64-string>"
```

#### 2. Project ID and Issue Type ID
- Go to Jira → Project Settings → Details
- Project ID is in the URL or project details
- Issue Type ID can be found via Jira API or project settings

---

## 📊 Response Format

### Success Response (201 Created)
```json
{
  "id": "10042",
  "key": "PROJ-123",
  "self": "https://your-domain.atlassian.net/rest/api/2/issue/10042"
}
```

### Error Response (400 Bad Request)
```json
{
  "error": "Missing 'summary' in request body."
}
```

### Jira API Error (Example)
```json
{
  "errorMessages": [],
  "errors": {
    "summary": "Field 'summary' cannot be empty"
  }
}
```

---

## 🛠️ Features

| Feature | Status |
|---------|--------|
| ✅ Summary field | Supported |
| ✅ Description field | Supported |
| ✅ ADF conversion | Automatic |
| ✅ Multi-line support | Supported |
| ✅ Error handling | Robust |
| ✅ Jenkins integration | Ready |

---

## 🔍 Troubleshooting

### Issue: Server won't start
**Check**: Port 9090 is available
```bash
lsof -i :9090
# If in use, kill or change PORT in server.js
```

### Issue: Authentication error
**Check**: AUTH_TOKEN is correctly encoded
```bash
# Test format
echo "Basic <your-token>" | wc -c
# Should be around 100+ characters
```

### Issue: Project not found
**Check**: PROJECT_ID and ISSUETYPE_ID are correct
- Verify in Jira project settings
- Test with Jira REST API directly

### Issue: Description not showing
**Check**: 
- Description field is being sent
- Check Jira issue for ADF content
- Verify no special characters causing issues

---

## 📝 Example Payloads

### Bug Report
```json
{
  "summary": "[BUG] Login page timeout",
  "description": "Environment: Production\nBrowser: Chrome 120\nSteps:\n1. Navigate to /login\n2. Enter credentials\n3. Click submit\nResult: 504 Gateway Timeout"
}
```

### Feature Request
```json
{
  "summary": "[Feature] Add dark mode",
  "description": "Users have requested dark mode support.\nBenefits:\n- Reduced eye strain\n- Battery savings\n- User preference"
}
```

### Test Failure
```json
{
  "summary": "Test Failed: test_user_login",
  "description": "Test: test_user_login\nStatus: FAILED\nError: AssertionError: Expected 200, got 500\nLog: See attached Jenkins build"
}
```

---

## 🔐 Security Notes

⚠️ **Important**:
- Never commit AUTH_TOKEN to version control
- Use environment variables in production
- Restrict server access to trusted networks
- Rotate API tokens regularly

### Using Environment Variables

```javascript
// Better approach
const AUTH_TOKEN = process.env.JIRA_AUTH_TOKEN;
const PROJECT_ID = process.env.JIRA_PROJECT_ID;
const ISSUETYPE_ID = process.env.JIRA_ISSUETYPE_ID;
```

```bash
# Set environment variables
export JIRA_AUTH_TOKEN="Basic ..."
export JIRA_PROJECT_ID="10000"
export JIRA_ISSUETYPE_ID="10001"

# Run server
node server.js
```

---

## 📚 Additional Resources

- [Jira REST API Documentation](https://developer.atlassian.com/cloud/jira/platform/rest/v2/)
- [Atlassian Document Format (ADF)](https://developer.atlassian.com/cloud/jira/platform/apis/document/structure/)
- [Jenkins HTTP Request Plugin](https://plugins.jenkins.io/http_request/)

---

**Version**: 2.0.0 (with Description Support)  
**Last Updated**: October 30, 2025  
**Maintained by**: Aziro Team

