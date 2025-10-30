#!/bin/bash

# Jira Reporting Server - Start Script

echo "═══════════════════════════════════════════════════════════"
echo "🎫 Starting Jira Issue Creator Server"
echo "═══════════════════════════════════════════════════════════"
echo ""

# Kill any existing server on port 9090
echo "🔍 Checking for existing server..."
if lsof -i :9090 > /dev/null 2>&1; then
    echo "⚠️  Port 9090 is in use. Stopping existing server..."
    lsof -ti :9090 | xargs kill -9 2>/dev/null
    sleep 1
    echo "✅ Stopped existing server"
fi

echo "🚀 Starting server..."
echo ""
echo "═══════════════════════════════════════════════════════════"
echo "   Server will run on: http://localhost:9090"
echo "   API Endpoint: http://localhost:9090/create-jira-issue"
echo "═══════════════════════════════════════════════════════════"
echo "   Press Ctrl+C to stop"
echo "═══════════════════════════════════════════════════════════"
echo ""

# Start the server
node server.js

