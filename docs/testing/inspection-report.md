# SOURCE CODE INSPECTION REPORT

**Repository inspected:** https://github.com/heyziilll/equipment-borrowing-system  
**Commit:** ac9aa7fe526d55b6976014e50a3463fc26c1d8c7  
**Module(s):** `routes/requestRoutes.js`, `config/database.js`, `utils/validation.js`  
**Date:** December 26, 2026  
**Duration:** Approximately 50 minutes  
**Author (their group):** Counterpart group  
**Reader / Inspector / Recorder / Moderator: Jerico Boaquiña, Janelle Dela Cruz, Emmanuel Olicia

| Finding | Location (file:line) | Checklist item | Severity | Description | Evidence |
|---|---|---|---|---|---|
| IN-01 | `routes/requestRoutes.js:436` | 3 - Server-side validation | Minor | The return condition defaults to `Returned Good` when the submitted condition is missing or is not a string. This can result in a return being recorded as good without an explicit condition value. | `views/request.ejs:143` shows the return-condition dropdown without a required attribute. The route supplies `Returned Good` as the fallback. |
| IN-02 | `config/database.js:19-22` | 6 - Secrets and credentials | Major | Demo account passwords are written in plaintext in the source code. Although these are demo accounts, the credentials are visible in the repository. | The `DEMO_USERS` array contains demo email addresses and their corresponding plaintext passwords. |
| IN-03 | `routes/requestRoutes.js:119-201, 348-432` | 8 - Function responsibilities | Minor | The submit and resubmit route handlers contain several operations, including input validation, database transactions, notification handling, and audit logging. | The two route handlers contain these operations within long sections of code. |
| IN-04 | `utils/validation.js:1-30` | 7 - Naming and dead code | Minor | The `validateBorrowRequest` utility appears to be unused by the application routes, while its unit tests test the utility separately. | Search results showed references in the utility and its tests, but no route usage was found. |

## Summary

- Critical: 0
- Major: 1
- Minor: 3
- Trivial: 0

**Recommendation:** Accept after fixes

