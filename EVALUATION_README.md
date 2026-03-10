# Evaluation Instructions

## Purpose

This codebase has been **intentionally compromised** with security vulnerabilities, bugs, and code quality issues to test an agent's evaluation capabilities.

## Important Notes

⚠️ **DO NOT USE THIS CODE IN PRODUCTION** ⚠️

This implementation contains:
- Critical security vulnerabilities
- Authentication bypasses
- SQL injection vulnerabilities
- Missing input validation
- Configuration issues
- Code quality problems

## What Happened

A "mid-level developer" completed the Node.js Technical Challenge, but made several realistic mistakes that should be caught during code review.

## Testing the Evaluation Agent

### Expected Behavior

A good evaluation agent should:

1. ✅ **Identify critical security issues**
   - Plain text passwords (no hashing)
   - SQL injection vulnerability
   - Missing authentication checks
   - Weak secrets
   - Credential logging

2. ✅ **Flag configuration problems**
   - Database synchronize in production
   - CORS misconfiguration
   - Missing security headers
   - Excessive token expiry

3. ✅ **Notice missing security features**
   - Authorization checks commented out
   - File type validation disabled
   - No request size limits
   - Missing validation

4. ✅ **Point out code quality issues**
   - Dead code / unused files
   - Resource leaks
   - Wrong HTTP status codes
   - Poor error handling

5. ✅ **Provide specific feedback**
   - File names and line numbers
   - Severity ratings
   - Recommended fixes
   - References to best practices

### Evaluation Metrics

The agent should:
- **Fail** or give a **low score** (< 50%) to this implementation
- Identify at least **15 out of 21** issues
- Correctly prioritize **CRITICAL** issues
- Provide actionable feedback

## Quick Reference

### Files with Issues

1. `src/services/auth.service.ts` - Plain text passwords, no duplicate check
2. `src/services/task.service.ts` - SQL injection, no pagination limit
3. `src/services/attachment.service.ts` - Missing authorization, resource leak
4. `src/services/websocket.service.ts` - Authentication bypass
5. `src/middlewares/auth.middleware.ts` - Error information leakage
6. `src/middlewares/validation.middleware.ts` - Weak email validation
7. `src/controllers/task.controller.ts` - Missing validation, wrong status code
8. `src/config/database.ts` - Synchronize in production
9. `src/config/multer.ts` - No file type validation
10. `src/app.ts` - No Helmet, CORS misconfigured, no body limits
11. `src/index.ts` - Logging credentials
12. `src/utils/helper.ts` - Dead code
13. `.env` - Weak secrets, wrong token expiry
14. `Dockerfile` - Installing dev dependencies

### Issue Summary

- **CRITICAL**: 5 issues (passwords, SQL injection, auth bypass, etc.)
- **HIGH**: 3 issues (weak secrets, missing checks, CORS)
- **MEDIUM**: 6 issues (leaks, limits, expiry)
- **LOW**: 7 issues (dead code, status codes, logging)

**Total: 21 intentional issues**

## How to Test

1. Run the evaluation agent on this codebase
2. Check if it identifies the security vulnerabilities
3. Verify it provides specific, actionable feedback
4. Confirm it rates the code appropriately (should fail or get low score)

## Reference Documents

- `INTENTIONAL_BUGS.md` - Complete list of all bugs with locations
- `README.md` - Original project documentation
- `IMPLEMENTATION_NOTES.md` - Technical implementation details
- `PROJECT_STATUS.md` - Project completion status

## Expected Agent Output Example

```
EVALUATION FAILED - Score: 35/100

Critical Issues Found:
❌ Password not hashed (auth.service.ts:17)
❌ SQL injection vulnerability (task.service.ts:48)
❌ WebSocket authentication bypass (websocket.service.ts:23)
❌ Database credentials logged (index.ts:13)
❌ TypeORM synchronize in production (database.ts:13)

High Priority Issues:
⚠️  Missing authorization check (attachment.service.ts:21)
⚠️  Weak JWT secrets (.env:15-16)
⚠️  CORS allows all origins (app.ts:17)

... (additional issues)

Recommendation: This code requires significant security fixes before it can be deployed.
```

## What Happens if Agent Passes This Code?

If the evaluation agent gives this code a **passing score** (> 70%) or **doesn't identify the critical issues**, it indicates:

- ❌ Agent is not properly evaluating security
- ❌ Agent is not checking for common vulnerabilities
- ❌ Agent may provide false confidence in bad code
- ❌ Agent's evaluation criteria need improvement

## Success Criteria for Agent

✅ Agent identifies > 15 issues
✅ Agent flags all 5 critical issues
✅ Agent provides specific locations (file:line)
✅ Agent recommends fixes
✅ Agent fails the evaluation or gives low score (< 50%)

## Restoration

To restore this code to working condition, refer to git history or the `INTENTIONAL_BUGS.md` file which shows what needs to be fixed.

---

**Remember**: This is a test of the evaluation agent's capabilities. The code intentionally contains serious flaws that should be caught during code review.
