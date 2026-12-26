# CSPC Equipment Borrowing System

A Node.js and Express app for browsing college equipment, submitting borrowing requests, handling releases and returns, and viewing department-level asset activity.

## Database setup

- For a new installation, create/select the target database in phpMyAdmin, select it, and import the single file `schema.sql`. It creates the core tables, departments, workflow/notification and return-review tables, and sample equipment. If you use a database name other than `equipment_borrowing_system`, set `DB_NAME` to match it.
- For an existing installation on the current schema, apply `migrations/007_quick_return_review.sql` in phpMyAdmin after the earlier required migrations. Do not run migration 007 after importing `schema.sql`; new installations already include its table. Migration 001 targets a different older schema variant.
- Configure `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `SESSION_SECRET`, and `PORT` in the environment. The default database name is `equipment_borrowing_system`.

The seven departments are CAS, CCS, CEA, CHS, CTDE, CTHBM, and Graduate School (GS). Each department starts with ten department-focused borrowable equipment types, with two units of each available. Students select their department during registration; staff accounts are provisioned by a system administrator. Custodians manage requests and inventory for their department. Deans have read-only utilization dashboards and scoped asset reports. Borrowers submit return evidence for staff review; equipment is not made available again until a return is approved.

The app seeds its configured demo accounts at startup; change or remove those accounts before production deployment. System administrators can provision a Department Admin for a specific department. Department Admin accounts manage that department's equipment and borrowing requests and can preview/download department-scoped reports; System Admin accounts retain system-wide access.

## Features

- Department-scoped inventory and borrowing requests; system administrators can manage cross-college departments, accounts, and audit activity.
- Custodians and department admins can approve/release or reject requests and review returns within their department; system admins have system-wide review access.
- Student and teacher return submissions require a JPG, JPEG, PNG, or WebP photo of no more than 5 MB. Evidence is stored privately in `uploads/returns/` and served only through an authenticated, department-scoped route.
- Quick Return Review lets authorized staff approve returns, request a replacement photo with a reason, or flag damage/missing parts and keep the equipment in maintenance.
- Borrow requests include start and return times. Requests reserve stock only for overlapping schedules, and submission checks capacity inside a transaction to prevent simultaneous overbooking.
- Authorized staff can return a request for correction with a reason; borrowers can update and resubmit it.
- Notifications show request updates and due-date reminders. Due reminders are generated once when the borrower opens the dashboard or notifications page.
- Dean dashboards summarize inventory, active borrowing, maintenance, overdue returns, popular equipment, and peak periods.
- Asset reports include current loans, overdue items, borrowing history, utilization, and equipment condition, with CSV download.
