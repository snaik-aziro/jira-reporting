# Jira Reporting Server

Express.js server that creates Jira tickets from test failure analysis and automation results.

## Project Structure

```
jira-reporting/
├── server.js                 # Express server
├── generate-auth-token.js   # Jira auth token generator
├── test-server-code.js       # Server testing utilities
├── start.sh                  # Startup script
├── package.json
└── node_modules/
```

## How to Run

### Prerequisites
- Node.js (v14 or higher)
- Jira API credentials

### Installation

```bash
cd jira-reporting
npm install
```

### Configuration

The server uses hardcoded Jira credentials in `server.js`. Update these:

```javascript
const AUTH_TOKEN = "Basic <your-base64-encoded-credentials>";
const JIRA_API_URL = "https://your-domain.atlassian.net/rest/api/2/issue";
const PROJECT_KEY = "YOUR_PROJECT_KEY";
```

### Start Server

```bash
# Using start script
./start.sh

# Or directly
node server.js
```

## Access Points

- **Server URL**: `http://localhost:9090`
- **Create Issue Endpoint**: `http://localhost:9090/create-jira-issue`

## Port

**Port: 9090**

The Express server runs on port 9090.

## API Endpoints

- `POST /create-jira-issue` - Create a Jira ticket from test failure data
  - Body: JSON with `summary` and `description` fields

## Features

- Automatic Jira ticket creation
- Test failure analysis integration
- Error handling and validation
- JSON payload validation
