# 🔥 QUICK FIX - JSON Parse Error

## ❌ The Problem

Your Jenkins pipeline is sending malformed JSON because special characters in the description aren't being escaped.

## ✅ THE FIX (Copy & Paste)

### Replace THIS:

```groovy
// ❌ BAD - Don't use string interpolation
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
```

### With THIS:

```groovy
// ✅ GOOD - Use JsonOutput.toJson()
import groovy.json.JsonOutput

def payload = [
    summary: params.ISSUE_SUMMARY,
    description: params.ISSUE_DESCRIPTION
]

httpRequest(
    url: 'http://localhost:9090/create-jira-issue',
    httpMode: 'POST',
    contentType: 'APPLICATION_JSON',
    requestBody: JsonOutput.toJson(payload)
)
```

## 🎯 Complete Working Example

```groovy
import groovy.json.JsonOutput

pipeline {
    agent any
    
    parameters {
        string(name: 'ISSUE_SUMMARY', description: 'Issue summary')
        text(name: 'ISSUE_DESCRIPTION', description: 'Issue description')
    }
    
    stages {
        stage('Create Jira Issue') {
            steps {
                script {
                    // ✅ Correct way - JsonOutput handles all escaping
                    def payload = [
                        summary: params.ISSUE_SUMMARY,
                        description: params.ISSUE_DESCRIPTION
                    ]
                    
                    def response = httpRequest(
                        url: 'http://localhost:9090/create-jira-issue',
                        httpMode: 'POST',
                        contentType: 'APPLICATION_JSON',
                        requestBody: JsonOutput.toJson(payload),
                        validResponseCodes: '200:299'
                    )
                    
                    echo "✅ Jira issue created: ${response.content}"
                }
            }
        }
    }
}
```

## 🚀 Why This Works

1. **JsonOutput.toJson()** automatically escapes:
   - Quotes: `"test"` → `\"test\"`
   - Newlines: `\n` → `\\n`
   - Backslashes: `\` → `\\`
   - All special characters

2. **No manual escaping needed** - Groovy handles everything

3. **Works with ANY content** - Even complex multi-line descriptions

## 📝 Test It

```groovy
// This description will now work perfectly:
def testDescription = '''
Test "quotes"
Test 'single quotes'
Line 1
Line 2
Path: C:\Users\test
Special: @#$%^&*()
'''

def payload = [
    summary: "Test Issue",
    description: testDescription
]

// JsonOutput.toJson() makes it valid JSON
httpRequest(
    url: 'http://localhost:9090/create-jira-issue',
    httpMode: 'POST',
    contentType: 'APPLICATION_JSON',
    requestBody: JsonOutput.toJson(payload)
)
```

## ✨ That's It!

Just add `import groovy.json.JsonOutput` and use `JsonOutput.toJson()` instead of string interpolation.

**No more JSON errors!** 🎉

