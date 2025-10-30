# 🔧 Jenkins Integration Guide - Fixing JSON Parsing Issues

## ❌ Common Problem: JSON Parse Error

### Error Message
```
SyntaxError: Expected ',' or '}' after property value in JSON at position 264
```

### Cause
When your description contains special characters (quotes, newlines, backslashes), the JSON becomes malformed.

**BAD Example:**
```groovy
// ❌ This will BREAK if description has quotes or newlines
def jsonPayload = """
{
    "summary": "${params.ISSUE_SUMMARY}",
    "description": "${params.ISSUE_DESCRIPTION}"
}
"""
```

If `params.ISSUE_DESCRIPTION` = `Test "failed" on line 1`, the JSON becomes:
```json
{
    "summary": "Some summary",
    "description": "Test "failed" on line 1"  // ❌ Invalid JSON!
}
```

---

## ✅ Solution: Use JsonOutput.toJson()

### Method 1: Use Groovy's JsonOutput (Recommended)

```groovy
import groovy.json.JsonOutput

pipeline {
    agent any
    
    parameters {
        string(name: 'ISSUE_SUMMARY', defaultValue: '', description: 'Issue summary')
        text(name: 'ISSUE_DESCRIPTION', defaultValue: '', description: 'Issue description')
    }
    
    stages {
        stage('Create Jira Issue') {
            steps {
                script {
                    // ✅ Properly construct JSON with escaping
                    def payload = [
                        summary: params.ISSUE_SUMMARY,
                        description: params.ISSUE_DESCRIPTION
                    ]
                    
                    def jsonPayload = JsonOutput.toJson(payload)
                    
                    echo "Sending payload: ${jsonPayload}"
                    
                    def response = httpRequest(
                        url: 'http://localhost:9090/create-jira-issue',
                        httpMode: 'POST',
                        contentType: 'APPLICATION_JSON',
                        requestBody: jsonPayload,
                        validResponseCodes: '200:299'
                    )
                    
                    echo "Jira Response: ${response.content}"
                }
            }
        }
    }
}
```

---

## 📝 Complete Examples

### Example 1: Basic Issue Creation

```groovy
import groovy.json.JsonOutput

stage('Create Jira') {
    steps {
        script {
            def payload = [
                summary: "Build Failed: ${env.JOB_NAME} #${env.BUILD_NUMBER}",
                description: "Build failed at ${env.BUILD_URL}"
            ]
            
            httpRequest(
                url: 'http://localhost:9090/create-jira-issue',
                httpMode: 'POST',
                contentType: 'APPLICATION_JSON',
                requestBody: JsonOutput.toJson(payload)
            )
        }
    }
}
```

### Example 2: With Parameters

```groovy
import groovy.json.JsonOutput

parameters {
    string(name: 'ISSUE_SUMMARY', description: 'Jira issue summary')
    text(name: 'ISSUE_DESCRIPTION', description: 'Detailed description')
}

stage('Create Jira Issue') {
    steps {
        script {
            def payload = [
                summary: params.ISSUE_SUMMARY,
                description: params.ISSUE_DESCRIPTION
            ]
            
            def response = httpRequest(
                url: 'http://localhost:9090/create-jira-issue',
                httpMode: 'POST',
                contentType: 'APPLICATION_JSON',
                requestBody: JsonOutput.toJson(payload)
            )
            
            echo "Created Jira issue: ${response.content}"
        }
    }
}
```

### Example 3: With Error Handling

```groovy
import groovy.json.JsonOutput

stage('Create Jira Issue') {
    steps {
        script {
            try {
                def payload = [
                    summary: params.ISSUE_SUMMARY,
                    description: params.ISSUE_DESCRIPTION
                ]
                
                def response = httpRequest(
                    url: 'http://localhost:9090/create-jira-issue',
                    httpMode: 'POST',
                    contentType: 'APPLICATION_JSON',
                    requestBody: JsonOutput.toJson(payload),
                    validResponseCodes: '200:299',
                    quiet: false
                )
                
                def jsonResponse = readJSON text: response.content
                echo "✅ Jira issue created: ${jsonResponse.key}"
                
            } catch (Exception e) {
                echo "❌ Failed to create Jira issue: ${e.message}"
                // Don't fail the build, just log
                currentBuild.result = 'UNSTABLE'
            }
        }
    }
}
```

### Example 4: Multi-line Description

```groovy
import groovy.json.JsonOutput

stage('Create Jira with Details') {
    steps {
        script {
            def description = """
                Build Information:
                - Job: ${env.JOB_NAME}
                - Build Number: ${env.BUILD_NUMBER}
                - URL: ${env.BUILD_URL}
                
                Test Results:
                - Total Tests: 100
                - Failed: 5
                - Passed: 95
                
                Failed Tests:
                1. test_user_login
                2. test_api_endpoint
            """.stripIndent()
            
            def payload = [
                summary: "Build #${env.BUILD_NUMBER} - Test Failures",
                description: description
            ]
            
            httpRequest(
                url: 'http://localhost:9090/create-jira-issue',
                httpMode: 'POST',
                contentType: 'APPLICATION_JSON',
                requestBody: JsonOutput.toJson(payload)
            )
        }
    }
}
```

---

## 🔍 Debugging

### Check Your JSON Before Sending

```groovy
import groovy.json.JsonOutput

script {
    def payload = [
        summary: params.ISSUE_SUMMARY,
        description: params.ISSUE_DESCRIPTION
    ]
    
    def jsonPayload = JsonOutput.toJson(payload)
    
    // Print to console for debugging
    echo "=== JSON Payload ==="
    echo jsonPayload
    echo "===================="
    
    // Send to API
    httpRequest(
        url: 'http://localhost:9090/create-jira-issue',
        httpMode: 'POST',
        contentType: 'APPLICATION_JSON',
        requestBody: jsonPayload
    )
}
```

### Validate JSON Format

```groovy
import groovy.json.JsonOutput
import groovy.json.JsonSlurper

script {
    def payload = [
        summary: params.ISSUE_SUMMARY,
        description: params.ISSUE_DESCRIPTION
    ]
    
    def jsonString = JsonOutput.toJson(payload)
    
    // Validate by parsing it back
    try {
        def slurper = new JsonSlurper()
        def parsed = slurper.parseText(jsonString)
        echo "✅ JSON is valid"
        echo "Summary: ${parsed.summary}"
        echo "Description length: ${parsed.description.length()}"
    } catch (Exception e) {
        echo "❌ Invalid JSON: ${e.message}"
        error("JSON validation failed")
    }
}
```

---

## 🚫 What NOT to Do

### ❌ BAD: String Interpolation

```groovy
// ❌ DON'T DO THIS - Will break with special characters
def jsonPayload = """
{
    "summary": "${params.ISSUE_SUMMARY}",
    "description": "${params.ISSUE_DESCRIPTION}"
}
"""
```

**Problems:**
- Breaks with quotes: `"Test "failed""`
- Breaks with newlines: `"Line 1\nLine 2"`
- Breaks with backslashes: `"Path: C:\Users\..."`

### ❌ BAD: Manual Escaping

```groovy
// ❌ DON'T DO THIS - Error-prone and incomplete
def escapedDesc = params.ISSUE_DESCRIPTION
    .replaceAll('"', '\\"')
    .replaceAll('\n', '\\n')
```

**Problems:**
- Hard to maintain
- Easy to miss edge cases
- JsonOutput handles everything automatically

---

## ✅ BEST PRACTICES

### 1. Always Use JsonOutput

```groovy
import groovy.json.JsonOutput

def payload = [key: value]
def json = JsonOutput.toJson(payload)
```

### 2. Handle Errors Gracefully

```groovy
try {
    // API call
} catch (Exception e) {
    echo "Failed: ${e.message}"
    currentBuild.result = 'UNSTABLE'
}
```

### 3. Log for Debugging

```groovy
echo "Payload: ${JsonOutput.toJson(payload)}"
```

### 4. Validate Response

```groovy
if (response.status == 201) {
    echo "✅ Success"
} else {
    echo "❌ Failed: ${response.content}"
}
```

---

## 🧪 Testing Your Pipeline

### Test with Special Characters

```groovy
parameters {
    // Test with this description
    text(
        name: 'ISSUE_DESCRIPTION',
        defaultValue: '''
Test "quotes"
Test 'single quotes'
Test newlines
Test backslash: C:\\Users\\test
Test special: @#$%^&*()
        ''',
        description: 'Test description'
    )
}
```

### Verify Server Response

```groovy
def response = httpRequest(...)

echo "Status: ${response.status}"
echo "Content: ${response.content}"

if (response.status >= 200 && response.status < 300) {
    def result = readJSON text: response.content
    echo "✅ Created issue: ${result.key}"
} else {
    echo "❌ Failed to create issue"
}
```

---

## 📊 Complete Working Example

```groovy
@Library('shared-library') _
import groovy.json.JsonOutput

pipeline {
    agent any
    
    parameters {
        string(
            name: 'ISSUE_SUMMARY',
            defaultValue: 'Default Summary',
            description: 'Jira issue summary'
        )
        text(
            name: 'ISSUE_DESCRIPTION',
            defaultValue: 'Default description',
            description: 'Detailed issue description'
        )
    }
    
    stages {
        stage('Validate Input') {
            steps {
                script {
                    if (!params.ISSUE_SUMMARY?.trim()) {
                        error("Summary is required")
                    }
                    echo "✅ Input validated"
                }
            }
        }
        
        stage('Create Jira Issue') {
            steps {
                script {
                    try {
                        // Construct payload
                        def payload = [
                            summary: params.ISSUE_SUMMARY,
                            description: params.ISSUE_DESCRIPTION ?: "No description provided"
                        ]
                        
                        // Convert to JSON with proper escaping
                        def jsonPayload = JsonOutput.toJson(payload)
                        
                        echo "=== Creating Jira Issue ==="
                        echo "Summary: ${params.ISSUE_SUMMARY}"
                        echo "Description length: ${payload.description.length()}"
                        
                        // Send to API
                        def response = httpRequest(
                            url: 'http://localhost:9090/create-jira-issue',
                            httpMode: 'POST',
                            contentType: 'APPLICATION_JSON',
                            requestBody: jsonPayload,
                            validResponseCodes: '200:299',
                            consoleLogResponseBody: true
                        )
                        
                        // Parse response
                        def result = readJSON text: response.content
                        
                        echo "✅ Jira issue created successfully"
                        echo "Issue Key: ${result.key}"
                        echo "Issue ID: ${result.id}"
                        echo "URL: ${result.self}"
                        
                        // Store for later stages
                        env.JIRA_ISSUE_KEY = result.key
                        
                    } catch (Exception e) {
                        echo "❌ Failed to create Jira issue"
                        echo "Error: ${e.message}"
                        echo "Stack trace: ${e.printStackTrace()}"
                        
                        // Mark build as unstable but don't fail
                        currentBuild.result = 'UNSTABLE'
                    }
                }
            }
        }
        
        stage('Post Actions') {
            when {
                expression { env.JIRA_ISSUE_KEY != null }
            }
            steps {
                script {
                    echo "Jira issue ${env.JIRA_ISSUE_KEY} was created"
                    // Add comment, update status, etc.
                }
            }
        }
    }
    
    post {
        success {
            echo "✅ Pipeline completed successfully"
        }
        failure {
            echo "❌ Pipeline failed"
        }
    }
}
```

---

## 🔗 Quick Reference

| Task | Command |
|------|---------|
| **Import JsonOutput** | `import groovy.json.JsonOutput` |
| **Create Map** | `def payload = [key: value]` |
| **Convert to JSON** | `JsonOutput.toJson(payload)` |
| **Read response** | `readJSON text: response.content` |
| **Handle errors** | Wrap in `try-catch` |

---

## 💡 Pro Tips

1. **Always use `JsonOutput.toJson()`** - It handles all escaping
2. **Test with special characters** - Quotes, newlines, etc.
3. **Log the payload** - For debugging
4. **Handle errors gracefully** - Don't fail the entire build
5. **Validate response** - Check status code and content

---

**Remember**: The golden rule is to **NEVER manually construct JSON strings with string interpolation**. Always use `JsonOutput.toJson()`.

🎉 Your Jira integration will be rock solid!

