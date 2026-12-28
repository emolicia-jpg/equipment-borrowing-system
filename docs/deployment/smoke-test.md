# Live Smoke Test

Live URL: https://equipment-borrowing-system-wn5j.onrender.com

Date: December 26, 2026

## Terminal checks

```text
curl -i https://equipment-borrowing-system-wn5j.onrender.com/health
HTTP/1.1 200 OK
{"status":"ok"}

curl -i https://equipment-borrowing-system-wn5j.onrender.com/requests
HTTP/1.1 302 Found
Location: /auth/login
```

## Browser checks

| Check | Status | Evidence/Result |
|---|---|---|
| Login page loads | Pass | `/auth/login` returned 200 and displayed the CSPC login form. |
| Protected page redirects | Pass | `/requests` returned 302 to `/auth/login`. |
| Register fresh account | Pending | Requires an approved deployed database and browser credentials. |
| Log in | Pending | Requires a deployed account. |
| Main borrowing task | Pending | Requires a live student account. |
| Privileged action | Pending | Requires an approved staff/admin account. |
| Logout and protected-route check | Pending | Requires a live authenticated session. |

The terminal health and protected-route checks were verified. Account-specific browser actions are not claimed without credentials or screenshots.
