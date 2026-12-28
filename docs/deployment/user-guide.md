# Equipment Borrowing System User Guide

Use invented account data in screenshots and demonstrations.

## Log in for the first time

**Purpose:** Sign in and open the dashboard for your role.

1. Open `https://equipment-borrowing-system-wn5j.onrender.com/auth/login`.
2. Enter your CSPC email in **Email Address**.
3. Enter your password in **Password**.
4. Select **Login**.

**Expected result:** You see the dashboard for your account role.

![Invented login data](../../docs/evidence/user-guide-login.png)

## Submit an equipment request

**Purpose:** Request equipment for a borrowing schedule.

1. Sign in as a student or faculty user.
2. Open **Requests**.
3. Select **Request equipment**.
4. Choose an invented equipment item.
5. Enter a quantity and purpose.
6. Choose the borrow date and return date.
7. Select **Submit Request**.

**Expected result:** The request appears as Pending or Checking for Equipment.

## Track a request

**Purpose:** Check whether a request is pending, approved, borrowed, overdue, or returned.

1. Sign in as the student or faculty user who made the request.
2. Open **Requests**.
3. Find the request by its request ID or equipment name.
4. Read the Status column.

**Expected result:** The status reflects the latest staff action.

## Submit return evidence

**Purpose:** Tell staff that you returned the borrowed item.

1. Sign in as the student or faculty borrower.
2. Open **Requests**.
3. For a Borrowed item, select **Return item**.
4. Enter the return condition and remarks.
5. Select a JPG, JPEG, PNG, or WebP evidence photo.
6. Submit the return evidence.

**Expected result:** The request is waiting for return review and the item remains unavailable until review is approved.

## Review and release a request

**Purpose:** Approve or reject an equipment request.

1. Sign in as a custodian, department administrator, coordinator, or system administrator with release permission.
2. Open **Requests** or the staff dashboard.
3. Locate the Pending request.
4. Select **Approve & release** or enter a reason and select **Reject**.

**Expected result:** The borrower sees the updated status and available equipment quantity is adjusted.

## Review return evidence

**Purpose:** Approve a return or request a correction.

1. Sign in as authorized staff.
2. Open **Admin → Returns**.
3. Open the submitted return.
4. Approve the return, request a replacement photo, or flag damage or missing parts.

**Expected result:** Available quantity is restored only after an approved return, or the return remains flagged for correction.

## Manage equipment

**Purpose:** Add or update department equipment.

1. Sign in as an administrator or department administrator.
2. Open **Equipment**.
3. Enter the item name, category, quantity, condition, status, and department.
4. Select the save or update action.

**Expected result:** The equipment list shows the new or updated record.

## View reports

**Purpose:** Inspect inventory, borrowing history, overdue items, and utilization.

1. Sign in as an admin, department admin, or dean.
2. Open **Reports**.
3. Review the report tables.
4. Select **Download CSV** if a file export is needed.

**Expected result:** The report shows data scoped to the account's permission level.

## Troubleshooting

| Problem | What to try |
|---|---|
| Login fails | Recheck the CSPC email domain and password. |
| Page redirects to login | Sign in again; the session may have expired. |
| 403 CSRF error | Reload the page and submit again with the newest form. |
| Request stock is unavailable | Choose another item or a different schedule. |
| Protected page is denied | Sign in with a role that has permission. |
| Live site does not respond | Open the deployment host status, then read app logs and `/health`. |
