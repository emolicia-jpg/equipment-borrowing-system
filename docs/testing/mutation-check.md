# Mutation Check Report

| ID | Deliberate Change | Failing Test(s) | Evidence |
|---|---|---|---|
| M1 | In `utils/validation.js`, changed the purpose minimum from 5 characters to 3 characters. | `Purpose Validation > purpose of 4 characters below minimum` and `POST /requests as student s1 > rejects an invalid purpose with 422 and keeps what was typed` | `docs/testing/mutation-M1-red.txt`, `docs/evidence/M1-red-output.png` |
| M2 | In `routes/requestRoutes.js`, removed the student ownership scope from the request-detail query. | `ownership and roles > student s2 cannot read request 7, which belongs to s1` | `docs/testing/mutation-M2-red.txt`, `docs/evidence/M2-red-output.png` |
| M3 | In `routes/reportRoutes.js`, removed `authorizeRoles(...REPORT_ROLES)` from the reports route. | `ownership and roles > a student is refused the reports page with 403` | `docs/testing/mutation-M3-red.txt`, `docs/evidence/M3-red-output.png` |

Each mutation was run against `npm test -- --reporter=verbose`, produced a failing red run, was recorded, and then restored with `git restore`-equivalent source edits.

## Final Verification

- **Test Files:** 2 passed
- **Total Tests:** 29 passed
- **Result:** All tests pass after restoring all three mutations.