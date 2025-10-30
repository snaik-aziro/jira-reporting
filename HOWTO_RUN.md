# 🚀 How to Run Jira Reporting Server

## ✅ Quick Start

### Method 1: Using Start Script (Easiest)
```bash
cd jira-reporting
./start.sh
```

### Method 2: Direct Node Command
```bash
cd jira-reporting
node server.js
```

---

## ❌ Common Issues & Solutions

### Issue 1: "Port 9090 already in use"

**Error:**
```
Error: listen EADDRINUSE: address already in use :::9090
```

**Solution:**
```bash
# Find what's using port 9090
lsof -i :9090

# Kill the process (replace PID with actual process ID)
kill -9 PID

# Or kill all on port 9090
lsof -ti :9090 | xargs kill -9

# Then start again
node server.js
```

**Quick Fix:**
```bash
# One-liner to kill and restart
lsof -ti :9090 | xargs kill -9 && node server.js
```

---

### Issue 2: "Cannot find module"

**Error:**
```
Error: Cannot find module 'express'
```

**Solution:**
```bash
# Install dependencies
npm install
```

---

### Issue 3: Server starts but immediately exits

**Check:**
```bash
# Run and see error messages
node server.js

# If it exits immediately, check for syntax errors
node --check server.js
```

---

## 🔍 Verify Server is Running

### Check if running:
```bash
curl http://localhost:9090
```

### Check what's on port 9090:
```bash
lsof -i :9090
```

Should show:
```
COMMAND   PID    USER   FD   TYPE   DEVICE  SIZE/OFF  NODE  NAME
node    12345   user   14u  IPv6   0x...        0t0   TCP   *:9090 (LISTEN)
```

---

## 🧪 Test the Server

### Test with cURL:
```bash
curl -X POST http://localhost:9090/create-jira-issue \
  -H "Content-Type: application/json" \
  -d '{
    "summary": "Test Issue",
    "description": "Test description"
  }'
```

### Expected Response:
```json
{
  "id": "10042",
  "key": "PROJ-123",
  "self": "https://your-jira.atlassian.net/rest/api/2/issue/10042"
}
```

---

## 📊 Server Status

### Check Server Status:
```bash
# Is it running?
ps aux | grep "node server.js"

# What port is it on?
lsof -i :9090
```

### View Server Logs:
```bash
# If running in background
tail -f server.log

# If running in foreground
# Logs appear in terminal
```

---

## 🔄 Restart Server

### Method 1: Using Script
```bash
./start.sh
# Automatically kills old server and starts new one
```

### Method 2: Manual
```bash
# Kill server
lsof -ti :9090 | xargs kill -9

# Start server
node server.js
```

### Method 3: Quick Restart
```bash
# One command
lsof -ti :9090 | xargs kill -9 && node server.js
```

---

## 🛑 Stop Server

### If Running in Foreground:
```
Press Ctrl+C
```

### If Running in Background:
```bash
# Find process ID
lsof -i :9090

# Kill it
kill -9 PID

# Or kill all node servers on port 9090
lsof -ti :9090 | xargs kill -9
```

---

## 🔧 Run in Background

### Start in background:
```bash
# With nohup
nohup node server.js > server.log 2>&1 &

# Save process ID
echo $! > server.pid
```

### Stop background server:
```bash
kill $(cat server.pid)
```

---

## 📝 Quick Reference

| Task | Command |
|------|---------|
| **Start** | `./start.sh` or `node server.js` |
| **Stop** | `Ctrl+C` or `lsof -ti :9090 \| xargs kill -9` |
| **Restart** | `./start.sh` |
| **Check if running** | `lsof -i :9090` |
| **Test** | `curl http://localhost:9090` |
| **Install deps** | `npm install` |

---

## 🎯 Complete Workflow

```bash
# 1. Navigate to directory
cd /Users/sagar.naik/Desktop/aziro-cluster-center/jira-reporting

# 2. Make sure dependencies are installed (first time only)
npm install

# 3. Start the server
./start.sh

# 4. In another terminal, test it
curl -X POST http://localhost:9090/create-jira-issue \
  -H "Content-Type: application/json" \
  -d '{"summary":"Test","description":"Testing"}'

# 5. Stop server when done
# Press Ctrl+C in the terminal where server is running
```

---

## 💡 Pro Tips

### Create Alias (Optional)
Add to `~/.bashrc` or `~/.zshrc`:
```bash
alias jira-start='cd ~/jira-reporting && ./start.sh'
alias jira-stop='lsof -ti :9090 | xargs kill -9'
alias jira-restart='lsof -ti :9090 | xargs kill -9 && cd ~/jira-reporting && node server.js'
```

Then just use:
```bash
jira-start
jira-stop
jira-restart
```

---

**🎉 Your server should now be running on http://localhost:9090**

