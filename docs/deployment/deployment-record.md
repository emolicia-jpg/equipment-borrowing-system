
# Deployment Record

## Deployment 1

Date: December 26, 2026
By: Olicia, Emmanuel R.; Boaquiña, Jerico; Dela Cruz, Janelle
Commit: 007a815 (main)
Target: Render / equipment-borrowing-system
Live URL: https://equipment-borrowing-system-wn5j.onrender.com
Changes: Portability, MySQL-backed sessions, environment example, deployment documentation, tests, and audit evidence
Schema: schema.sql verified against the local database; production schema status must be confirmed in Render environment logs
Smoke: /health 200; protected /requests redirected to /auth/login; login page 200
Rollback: Render -> Deploys -> select the previous successful release -> Roll Back
