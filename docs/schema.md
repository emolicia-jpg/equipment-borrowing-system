# Database Schema Documentation

The complete schema is in `schema.sql`.

| Table.column | Type | Purpose | Required | Retention |
|---|---|---|---|---|
| departments.id | INT | Unique department identifier | Yes | Until department deletion |
| departments.code | VARCHAR(20) | Short department code | Yes | Until department deletion |
| departments.name | VARCHAR(120) | Department display name | Yes | Until department deletion |
| users.id | INT | Unique account identifier | Yes | Until account deletion |
| users.full_name | VARCHAR(100) | Account holder name | Yes | Until account deletion |
| users.email | VARCHAR(255) | Login identity | Yes | Until account deletion |
| users.password_hash | VARCHAR(255) | bcrypt password hash | Yes | Until account deletion |
| users.role | ENUM/VARCHAR | Role-based access | Yes | Until account deletion |
| users.department_id | INT | Department scope | Yes | Until account deletion |
| equipment.id | INT | Unique equipment identifier | Yes | Until record deletion |
| equipment.name | VARCHAR(150) | Equipment name | Yes | Until record deletion |
| equipment.category | VARCHAR(80) | Equipment category | Yes | Until record deletion |
| equipment.total_quantity | INT UNSIGNED | Total owned units | Yes | Until record deletion |
| equipment.available_qty | INT UNSIGNED | Currently available units | Yes | Until record deletion |
| equipment.condition | VARCHAR(40) | Equipment condition | Yes | Until record deletion |
| equipment.department_id | INT | Owning department | Yes | Until record deletion |
| borrow_requests.id | INT | Unique request identifier | Yes | Until audit policy permits removal |
| borrow_requests.user_id | INT | Request owner | Yes | Until audit policy permits removal |
| borrow_requests.equipment_id | INT | Requested equipment | Yes | Until audit policy permits removal |
| borrow_requests.request_note | VARCHAR(500) | Borrowing purpose | Yes | Until audit policy permits removal |
| borrow_requests.quantity | INT UNSIGNED | Requested unit count | Yes | Until audit policy permits removal |
| borrow_requests.requested_start_date | DATE | Scheduled start | Yes | Until audit policy permits removal |
| borrow_requests.requested_due_date | DATE | Scheduled return | Yes | Until audit policy permits removal |
| borrow_requests.status | VARCHAR(32) | Request lifecycle state | Yes | Until audit policy permits removal |
| return_submissions.request_id | INT | Borrow request reviewed | Yes | Until audit policy permits removal |
| return_submissions.photo_path | VARCHAR(255) | Private evidence location | Yes | Until evidence retention expires |
| audit_logs.details | TEXT | Audit details | No | Follow institutional audit retention |
| notifications.message | VARCHAR(500) | Notification text | Yes | Follow notification retention policy |
