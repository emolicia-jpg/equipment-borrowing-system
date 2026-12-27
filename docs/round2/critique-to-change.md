# Round 2 Critique-to-Change Table

| Critique | Raised in Round 1 | Issue | What changed | Evidence |
|---|---|---|---|---|
| C-01 | Missing CSRF protection on state-changing forms | #41 | Added CSRF middleware in `middleware/csrf.js` and integrated token checks in `app.js` and form views | PR #58; `tests/routes.test.js` passes (`docs/testing/test-run.txt`) |
| C-02 | Any student can view another student's borrowing request by editing the ID in the URL | #42 | Enforced ownership validation in backend queries inside `routes/requestRoutes.js`; unauthorized access returns 403/404 | PR #60; `docs/evidence/TC-SEC-01_Student_Request_Isolation.png` |
| C-03 | Overlapping reservation dates allowed for the same equipment item | #43 | Added server-side date overlap validation and centralized helpers in `utils/validation.js` | PR #62; `tests/validation.test.js` passes; `docs/evidence/TC-REQ-04_Overlapping_Reservation.png` |
| C-04 | Lack of automated tests and regression checks on main | #44 | Added Vitest suite (`vitest.config.js`, `tests/routes.test.js`, `tests/validation.test.js`, `tests/scripts/reset-test-db.js`) and mutation checks | PR #64; `docs/testing/test-run.txt`; `docs/testing/mutation-check.md`; `M1`–`M3` red outputs in `docs/evidence/` |
| C-05 | Equipment return review and quantity restoration needed clearer tracking | #45 | Added quick return review workflow (`migrations/007_quick_return_review.sql`, `routes/returnReviewRoutes.js`, `utils/returnUploads.js`, `views/return-review.ejs`) | PR #66; `docs/evidence/TC-RET-01_Mark_as_Returned.png`, `TC-RET-02_Quantity_Restoration.png` |
| C-06 | Requests SMS notifications for approval, release, and return updates | #46 | Not changed: No SMS gateway budget; in-app notifications (`routes/notificationRoutes.js`, `utils/notifications.js`, `views/notifications.ejs`) are provided instead | Known issues, `README.md` |
