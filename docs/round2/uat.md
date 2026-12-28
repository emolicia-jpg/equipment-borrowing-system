# User Acceptance Testing (UAT) Record

## Participant P1
* **Role:** Third-year student, first use (no names recorded)
* **Date:** 2026-12-27
* **Device:** Laptop, Google Chrome
* **Task:** "Kailangan mong humiram ng projector para sa klase. Mag-submit ng borrowing request, tapos tingnan kung ano na ang status ng request mo."
* **Result:** Completed
* **Time:** 2m 45s

### Observations
| Time | Observation | Defect Link | Severity / Priority |
|---|---|---|---|
| 0:20 | Hesitated 10s looking for the equipment search bar on `views/dashboard-student.ejs` | DEF-021 | Minor / P3 |
| 1:35 | Refreshed the page after submitting to confirm the request status updated | DEF-022 | Minor / P2 |
| 2:10 | Checked `views/notifications.ejs` to verify if confirmation appeared | DEF-023 | Minor / P3 |

### Afterwards
* **Confusing:** "Medyo matagal ko lang nahanap kung saan titingnan agad kung pending pa yung request pagka-submit."
* **Expected:** "Sana pagka-submit, diretso agad sa malinaw na confirmation at status page."

---

## Participant P2
* **Role:** Custodian / Staff, first use (no names recorded)
* **Date:** 2026-12-27
* **Device:** Laptop, Google Chrome
* **Task:** "Hanapin ang pinakamatagal nang pending na borrowing request, i-approve at i-release ito, at i-check ang quick return review page."
* **Result:** Completed
* **Time:** 3m 10s

### Observations
| Time | Observation | Defect Link | Severity / Priority |
|---|---|---|---|
| 0:45 | Took 15s checking which dashboard section listed the oldest pending requests | DEF-024 | Minor / P2 |
| 2:20 | Opened `views/return-review.ejs` and completed review; checked active borrowings to verify | DEF-025 | Minor / P3 |

### Afterwards
* **Confusing:** "Okay naman yung Approve, Release, at Return Review, pero mas mabilis sana kung naka-sort na agad yung pinakamatagal na pending sa itaas."
* **Expected:** "Isang tingin lang sa dashboard, kita na agad yung oldest pending request."

---

## UAT Summary
* **Participants:** 2 intended users (1 student, 1 custodian/staff)
* **Tasks:** 2 (1 per role)
* **Completion Rate:** 100% (2/2)
* **Median Time:** 2m 57s
* **Defects Produced:** 5 (0 Critical, 0 P1, 2 P2, 3 P3) — all P2/P3 items logged under Known Issues in `README.md`
