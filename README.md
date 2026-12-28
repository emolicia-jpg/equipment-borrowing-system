# CSPC Equipment Borrowing System

The CSPC Equipment Borrowing System lets students and faculty browse department equipment, submit borrowing requests, track active and overdue loans, and submit return evidence. Custodians, coordinators, department administrators, deans, and system administrators review requests, manage equipment, view reports, and record audits.

## Live URL

- https://equipment-borrowing-system-wn5j.onrender.com
- Host: Render
- Database: Managed MySQL service named `equipment_borrowing_system`

## Technology

- Node.js 20 or later
- Express 5
- EJS
- MySQL2
- express-session with express-mysql-session
- Multer
- bcrypt
- Vitest and Supertest

## Clean-clone setup

1. Install Node.js 20 or later and MySQL.
2. Clone the repository:
   `git clone https://github.com/emolicia-jpg/equipment-borrowing-system.git`
3. Enter the project:
   `cd equipment-borrowing-system`
4. Install dependencies:
   `npm ci`
5. Copy `.env.example` to `.env` and fill in local values.
6. Create the database and import `schema.sql` in MySQL.
7. Start the app:
   `npm start`
8. Open `http://localhost:3000`.
9. Run automated tests:
   `npm test`

## Environment variables

| Variable | Purpose | Example |
|---|---|---|
| NODE_ENV | Runtime mode | development or production |
| PORT | HTTP listen port | 3000 |
| DB_HOST | Database host | Managed database host |
| DB_PORT | Database port | 3306 |
| DB_USER | Database user | Application database user |
| DB_PASSWORD | Database password | Blank in `.env.example` |
| DB_NAME | Database name | equipment_borrowing_system |
| DB_SSL | Enable MySQL TLS | false or true |
| SESSION_SECRET | Signs and encrypts session identifiers | Blank in `.env.example` |

Never commit `.env` or real credentials.

## Database

Apply the complete schema once:

`mysql -h <host> -P <port> -u <user> -p <database> < schema.sql`

For an existing installation, apply only the migration identified for the missing table or column. The main tables include `departments`, `users`, `equipment`, `borrow_requests`, `return_submissions`, `audit_logs`, and `notifications`.

## Routes

| Route | Purpose | Access |
|---|---|---|
| `/auth/login` | Sign in | Public |
| `/auth/register` | Register student or faculty | Public |
| `/dashboard` | Role-specific dashboard | Authenticated |
| `/equipment` | Browse and manage equipment | Role-dependent |
| `/requests` | View borrowing requests | Authenticated |
| `/requests/submit` | Submit a request | Student or faculty |
| `/requests/release/:id` | Approve and release a request | Authorized staff |
| `/reports` | Preview asset reports | Admin, department admin, or dean |
| `/reports.csv` | Download asset report | Admin, department admin, or dean |
| `/health` | Deployment health check | Public |

## Testing

The test suite uses a separate MySQL database and resets it before each run.

`npm test`

Expected result: two test files pass and 29 tests pass. Test output is saved in `docs/testing/test-run.txt`.

## Deployment

The approved target is Render.

- Build command: `npm ci`
- Start command: `npm start`
- Runtime: Set `NODE_ENV=production`, `PORT`, database variables, `DB_SSL=true` when required, and `SESSION_SECRET` in Render environment settings.
- Schema: Apply `schema.sql` once to the managed database. Apply later migration files only when the release requires them.
- Logs: Open Render → service → Logs.
- Rollback: Open Render → Deploys → select the previous successful release → Roll Back.

## Known issues

1. Live browser smoke checks require instructor-approved accounts and database credentials.
2. Clean-clone and clean-clone signatures depend on another group completing the handover test.
3. Some historical test and deployment evidence may use a local path and should not be treated as a deployed screenshot.

## AI-use disclosure

AI assistance was used to reorganize code, create automated tests, format documentation, and verify deployment steps. Human reviewers remain responsible for the deployed configuration, account permissions, live data, and security decisions.

## Licence

No external licence has been declared for this academic project. The repository should not be reused commercially until the group or institution adds a licence.

## Known Issues

* **SMS Notifications (Not changed):** Not implemented due to lack of SMS gateway budget. The system uses in-app notifications (`routes/notificationRoutes.js`, `utils/notifications.js`, `views/notifications.ejs`) instead.

* **Pending Request Default Sorting (UAT — P2):** Oldest pending requests are not automatically pinned to the top of the custodian/admin queue; staff must scan the list manually. Deferred past code freeze as a non-critical UX enhancement.

* **Post-Submit Status Redirect (UAT — P2):** After submitting a borrowing request, students sometimes refresh or check `views/notifications.ejs` to confirm submission status. Deferred as a minor UX enhancement.

* **Dashboard Queue Navigation (UAT — P3):** First-time student and staff users briefly hesitated locating the search bar (`views/dashboard-student.ejs`) and pending queue on their initial visit. Scheduled for future UI polish.
