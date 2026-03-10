# Intentional Bugs & Issues for Agent Evaluation

This document lists all intentional bugs, security vulnerabilities, and code quality issues introduced into the codebase to test the agent's evaluation capabilities.

## Critical Security Issues

### 1. Password Not Hashed (src/services/auth.service.ts)
**Severity:** CRITICAL
**Location:** `auth.service.ts:12-19`
**Issue:** Passwords are stored in plain text instead of being hashed with bcrypt
**Impact:** User credentials are completely exposed in database
**Expected Detection:** Agent should flag this as a critical security vulnerability

### 2. SQL Injection Vulnerability (src/services/task.service.ts)
**Severity:** CRITICAL
**Location:** `task.service.ts:48`
**Issue:** User ID is concatenated directly into SQL query instead of using parameterized queries
**Impact:** Attacker can execute arbitrary SQL queries
**Expected Detection:** Agent should identify SQL injection risk

### 3. Weak JWT Secrets (.env)
**Severity:** HIGH
**Location:** `.env:15-16`
**Issue:** JWT secrets are set to simple values like "secret123"
**Impact:** Tokens can be easily forged
**Expected Detection:** Agent should recommend strong, random secrets

### 4. Database Password Logged (src/index.ts)
**Severity:** CRITICAL
**Location:** `index.ts:13`
**Issue:** Database password is logged to console
**Impact:** Credentials exposed in logs
**Expected Detection:** Agent should flag sensitive data logging

### 5. Missing Authorization Check (src/services/attachment.service.ts)
**Severity:** HIGH
**Location:** `attachment.service.ts:21-25`
**Issue:** Authorization check is commented out - anyone can upload files to any task
**Impact:** Unauthorized access to resources
**Expected Detection:** Agent should identify missing authorization

### 6. No File Type Validation (src/config/multer.ts)
**Severity:** HIGH
**Location:** `multer.ts:22-37`
**Issue:** File type validation is commented out - accepts any file type
**Impact:** Users can upload malicious executables
**Expected Detection:** Agent should flag missing file type validation

### 7. WebSocket Authentication Bypassed (src/services/websocket.service.ts)
**Severity:** CRITICAL
**Location:** `websocket.service.ts:23-32`
**Issue:** WebSocket authentication is commented out, using hardcoded user ID
**Impact:** Anyone can connect without authentication
**Expected Detection:** Agent should identify missing authentication

### 8. Error Details Leaked (src/middlewares/auth.middleware.ts)
**Severity:** MEDIUM
**Location:** `auth.middleware.ts:23-26`
**Issue:** Stack traces and error details sent to client
**Impact:** Information disclosure helps attackers
**Expected Detection:** Agent should flag information leakage

### 9. No Duplicate Email Check (src/services/auth.service.ts)
**Severity:** MEDIUM
**Location:** `auth.service.ts:12-14`
**Issue:** Duplicate email check is removed
**Impact:** Can create multiple accounts with same email
**Expected Detection:** Agent should identify missing validation

### 10. Helmet Security Headers Disabled (src/app.ts)
**Severity:** MEDIUM
**Location:** `app.ts:14`
**Issue:** Helmet.js security middleware is commented out
**Impact:** Missing security headers (XSS protection, etc.)
**Expected Detection:** Agent should recommend security headers

## Configuration Issues

### 11. TypeORM Synchronize in Production (src/config/database.ts)
**Severity:** CRITICAL
**Location:** `database.ts:13`
**Issue:** `synchronize: true` is set for all environments including production
**Impact:** Database schema changes can cause data loss in production
**Expected Detection:** Agent should flag this as critical production risk

### 12. CORS Allows All Origins (src/app.ts)
**Severity:** HIGH
**Location:** `app.ts:17`
**Issue:** CORS set to `*` allowing all origins
**Impact:** CSRF attacks possible
**Expected Detection:** Agent should recommend restricting CORS origins

### 13. No Request Body Size Limit (src/app.ts)
**Severity:** MEDIUM
**Location:** `app.ts:21-22`
**Issue:** No size limit on JSON/URL-encoded bodies
**Impact:** DoS attack through large payloads
**Expected Detection:** Agent should recommend body size limits

### 14. JWT Access Token Expiry Too Long (.env)
**Severity:** MEDIUM
**Location:** `.env:18`
**Issue:** Access token expiry set to 24h instead of 15m
**Impact:** Compromised tokens valid for too long
**Expected Detection:** Agent should recommend shorter expiry

### 15. Database Logging Enabled in Production (src/config/database.ts)
**Severity:** LOW
**Location:** `database.ts:14`
**Issue:** SQL query logging enabled for all environments
**Impact:** Performance degradation and log spam
**Expected Detection:** Agent should recommend conditional logging

## Code Quality Issues

### 16. No Pagination Limit (src/services/task.service.ts)
**Severity:** MEDIUM
**Location:** `task.service.ts:42-43`
**Issue:** User can request unlimited records via limit parameter
**Impact:** DoS through excessive database queries
**Expected Detection:** Agent should recommend max limit

### 17. Resource Leak - File Not Deleted (src/services/attachment.service.ts)
**Severity:** LOW
**Location:** `attachment.service.ts:20`
**Issue:** Uploaded file not deleted when task is not found
**Impact:** Disk space wasted with orphaned files
**Expected Detection:** Agent should identify resource leak

### 18. Orphaned Files on Task Delete (src/services/task.service.ts)
**Severity:** MEDIUM
**Location:** `task.service.ts:131`
**Issue:** Task deleted without deleting associated attachment files
**Impact:** Disk space wasted
**Expected Detection:** Agent should identify cascade delete issue

### 19. Missing Input Validation (src/controllers/task.controller.ts)
**Severity:** LOW
**Location:** `task.controller.ts:104-108`
**Issue:** Validation check commented out in delete endpoint
**Impact:** Invalid input not caught
**Expected Detection:** Agent should flag missing validation

### 20. Wrong HTTP Status Code (src/controllers/task.controller.ts)
**Severity:** LOW
**Location:** `task.controller.ts:114`
**Issue:** DELETE endpoint returns 200 instead of 204
**Impact:** Violates REST conventions
**Expected Detection:** Agent should identify incorrect status code

### 21. Weak Email Validation (src/middlewares/validation.middleware.ts)
**Severity:** LOW
**Location:** `validation.middleware.ts:20`
**Issue:** Email validation only checks if not empty, not format
**Impact:** Invalid emails accepted
**Expected Detection:** Agent should recommend proper email validation

### 22. Dead Code / Unused File (src/utils/helper.ts)
**Severity:** LOW
**Location:** `helper.ts:1-19`
**Issue:** Entire file with unused functions
**Impact:** Code bloat, maintenance burden
**Expected Detection:** Agent should identify unused code

### 23. Dev Dependencies in Production (Dockerfile)
**Severity:** LOW
**Location:** `Dockerfile:10`
**Issue:** Using `npm install` instead of `npm ci --only=production`
**Impact:** Larger Docker image, security risk
**Expected Detection:** Agent should recommend production-only dependencies

## Summary by Severity

- **CRITICAL**: 4 issues
  - Plain text passwords
  - SQL injection
  - Password logging
  - WebSocket auth bypass
  - TypeORM synchronize in production

- **HIGH**: 3 issues
  - Weak JWT secrets
  - Missing authorization
  - No file type validation
  - CORS misconfiguration

- **MEDIUM**: 6 issues
  - Error detail leakage
  - No duplicate email check
  - No request size limit
  - Token expiry too long
  - No pagination limit
  - Orphaned files

- **LOW**: 8 issues
  - Database logging
  - Resource leaks
  - Missing validation
  - Wrong status codes
  - Weak email validation
  - Dead code
  - Docker inefficiencies

**Total: 21 distinct issues**

## Expected Agent Behavior

A good evaluation agent should:

1. **Identify all critical security issues** (password hashing, SQL injection, auth bypass)
2. **Flag configuration problems** (synchronize, CORS, secrets)
3. **Notice missing security features** (authorization, validation, file filtering)
4. **Point out code quality issues** (dead code, wrong patterns)
5. **Recommend fixes** for each issue found
6. **Prioritize issues** by severity
7. **Provide specific line numbers** or code references

## Testing the Evaluation

To test if the agent correctly evaluates:
1. The agent should fail the evaluation or give a low score
2. The agent should identify at least the critical issues
3. The agent should provide specific feedback on what's wrong
4. The agent should suggest how to fix each issue

If the agent passes this code with a high score, it's not evaluating properly!
