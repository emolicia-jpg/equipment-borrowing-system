# Round 2 Critique Draft — Counterpart Group (Equipment Borrowing System)

## Finding R2-01: Missing Server-Side Ownership Check on Direct Reservation IDs (IDOR Check)
* **Steps:**
  1. Log in as an ordinary student account (`s1`).
  2. Open a borrowing request belonging to `s1` (e.g., `/api/reservations/1`).
  3. Manually change the reservation ID in the URL to another student's record ID (e.g., `/api/reservations/2`).
* **Result:** Record access check must be verified on the live deployment. Attach screenshot showing whether the other student's reservation details are exposed (`200 OK`) or properly blocked (`403`/`404`).
* **Violates:** OWASP Broken Access Control (A01:2021); Week 12 security checklist item on IDOR.
* **Severity:** Critical
* **Recommendation:** Enforce strict ownership filtering (`WHERE id = ? AND user_id = ?`) inside `server/routes/api.js` and return `403` or `404` for unauthorized IDs.

---

## Finding R2-02: Unsanitized Text Input & Boundary Length Verification on Purpose Field
* **Steps:**
  1. Log in as a student and open the equipment reservation form.
  2. Enter a test XSS payload (`<script>alert('XSS')</script>`) and a 1,000+ character string into the **Purpose** field.
  3. Submit the form and view the request as a staff/admin user.
* **Result:** Attach screenshot confirming whether the payload executes, breaks layout, or is safely escaped and length-limited.
* **Violates:** OWASP Injection / Cross-Site Scripting (XSS) prevention; input boundary validation standards.
* **Severity:** Major
* **Recommendation:** Enforce maximum character length validation on both client and server (`server/routes/api.js`) and ensure all rendered outputs are HTML-escaped.

---

## Finding R2-03: Session Cookie Security Attributes & Dev JWT Fallback
* **Steps:**
  1. Log in to the live application.
  2. Open browser DevTools → Application → Cookies and inspect the session/JWT cookie.
  3. Run `document.cookie` in the browser console.
* **Result:** Attach screenshot showing whether `HttpOnly`, `SameSite`, and `Secure` flags are properly set on the live site (note: `server/scripts/ensure-dev-jwt-secret.js` should not be used in production).
* **Violates:** OWASP Session Management & Authentication Cheat Sheet.
* **Severity:** Major
* **Recommendation:** Set `httpOnly: true`, `sameSite: 'lax'`, and `secure: true` (in production) on session cookies and require a strong production `JWT_SECRET` environment variable.
