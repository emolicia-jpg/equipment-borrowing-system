-- Complete schema for a new equipment_borrowing_system database.
-- Select the target database in phpMyAdmin before importing this file.

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS departments (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO departments (code, name) VALUES
  ('CAS', 'College of Arts and Sciences'),
  ('CCS', 'College of Computer Studies'),
  ('CEA', 'College of Engineering and Architecture'),
  ('CHS', 'College of Health Sciences'),
  ('CTDE', 'College of Technological and Developmental Education'),
  ('CTHBM', 'College of Tourism, Hospitality and Business Management'),
  ('GS', 'Graduate School')
ON DUPLICATE KEY UPDATE name = VALUES(name);

CREATE TABLE IF NOT EXISTS users (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM(
    'student',
    'faculty',
    'custodian',
    'coordinator',
    'property',
    'dean',
    'admin',
    'security',
    'department_admin'
  ) NOT NULL DEFAULT 'student',
  department_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_users_department (department_id),
  CONSTRAINT fk_users_department
    FOREIGN KEY (department_id) REFERENCES departments(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS equipment (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(80) NOT NULL,
  total_quantity INT UNSIGNED NOT NULL,
  available_qty INT UNSIGNED NOT NULL DEFAULT 0,
  `condition` VARCHAR(40) NOT NULL DEFAULT 'Good',
  status VARCHAR(20) NOT NULL DEFAULT 'Available',
  department_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_equipment_department (department_id),
  CONSTRAINT fk_equipment_department
    FOREIGN KEY (department_id) REFERENCES departments(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS borrow_requests (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  equipment_id INT NOT NULL,
  department_id INT NOT NULL,
  request_note VARCHAR(500) NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  requested_start_date DATE NOT NULL,
  requested_start_time TIME NOT NULL DEFAULT '00:00:00',
  requested_due_date DATE NOT NULL,
  requested_due_time TIME NOT NULL DEFAULT '23:59:00',
  status VARCHAR(32) NOT NULL DEFAULT 'pending',
  pre_condition VARCHAR(100) NULL,
  post_condition VARCHAR(100) NULL,
  decision_note TEXT NULL,
  approved_by INT NULL,
  approved_at TIMESTAMP NULL DEFAULT NULL,
  borrowed_at TIMESTAMP NULL DEFAULT NULL,
  returned_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_borrow_requests_user_status (user_id, status),
  INDEX idx_borrow_requests_department_status (department_id, status),
  INDEX idx_borrow_requests_equipment_schedule_status
    (equipment_id, status, requested_start_date, requested_due_date),
  INDEX idx_borrow_requests_approved_by (approved_by),
  CONSTRAINT fk_borrow_requests_user
    FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_borrow_requests_equipment
    FOREIGN KEY (equipment_id) REFERENCES equipment(id),
  CONSTRAINT fk_borrow_requests_department
    FOREIGN KEY (department_id) REFERENCES departments(id),
  CONSTRAINT fk_borrow_requests_approved_by
    FOREIGN KEY (approved_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS return_submissions (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  request_id INT NOT NULL,
  return_condition VARCHAR(40) NOT NULL,
  remarks TEXT NULL,
  photo_path VARCHAR(255) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'pending',
  review_note VARCHAR(500) NULL,
  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_by INT NULL,
  reviewed_at TIMESTAMP NULL DEFAULT NULL,
  INDEX idx_return_submissions_status_time (status, submitted_at),
  INDEX idx_return_submissions_request_status (request_id, status, submitted_at),
  CONSTRAINT fk_return_submissions_request FOREIGN KEY (request_id)
    REFERENCES borrow_requests(id),
  CONSTRAINT fk_return_submissions_reviewer FOREIGN KEY (reviewed_by)
    REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  actor_user_id INT NULL,
  actor_role VARCHAR(32) NOT NULL,
  department_id INT NULL,
  action VARCHAR(80) NOT NULL,
  entity_type VARCHAR(40) NOT NULL,
  entity_id BIGINT NULL,
  details TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_logs_created_at (created_at),
  INDEX idx_audit_logs_department (department_id),
  INDEX idx_audit_logs_actor (actor_user_id),
  CONSTRAINT fk_audit_logs_department
    FOREIGN KEY (department_id) REFERENCES departments(id),
  CONSTRAINT fk_audit_logs_actor
    FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  request_id INT NULL,
  notification_type VARCHAR(40) NOT NULL,
  message VARCHAR(500) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  read_at TIMESTAMP NULL DEFAULT NULL,
  INDEX idx_notifications_user_unread (user_id, read_at, created_at),
  INDEX idx_notifications_request_type (request_id, notification_type),
  CONSTRAINT fk_notifications_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_notifications_request
    FOREIGN KEY (request_id) REFERENCES borrow_requests(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO equipment
  (name, category, total_quantity, available_qty, `condition`, status, department_id)
SELECT catalog.name, catalog.category, 2, 2, 'Good', 'Available', departments.id
FROM (
  SELECT 'CAS' AS department_code, 'Digital microscope' AS name, 'Science laboratory' AS category
  UNION ALL SELECT 'CAS', 'Compound microscope', 'Science laboratory'
  UNION ALL SELECT 'CAS', 'Digital pH meter', 'Science laboratory'
  UNION ALL SELECT 'CAS', 'Digital weighing scale', 'Science laboratory'
  UNION ALL SELECT 'CAS', 'Binoculars', 'Field research'
  UNION ALL SELECT 'CAS', 'Portable audio recorder', 'Field research'
  UNION ALL SELECT 'CAS', 'DSLR camera', 'Media equipment'
  UNION ALL SELECT 'CAS', 'Camera tripod', 'Media equipment'
  UNION ALL SELECT 'CAS', 'Portable projector', 'Presentation equipment'
  UNION ALL SELECT 'CAS', 'Wireless presentation microphone', 'Presentation equipment'
  UNION ALL SELECT 'CCS', 'Laptop computer', 'Computing equipment'
  UNION ALL SELECT 'CCS', 'Desktop computer', 'Computing equipment'
  UNION ALL SELECT 'CCS', 'Managed network switch', 'Networking equipment'
  UNION ALL SELECT 'CCS', 'Wireless router', 'Networking equipment'
  UNION ALL SELECT 'CCS', 'Raspberry Pi development kit', 'Computer hardware'
  UNION ALL SELECT 'CCS', 'Arduino development kit', 'Computer hardware'
  UNION ALL SELECT 'CCS', 'External solid-state drive', 'Storage'
  UNION ALL SELECT 'CCS', 'Webcam', 'Computer peripherals'
  UNION ALL SELECT 'CCS', 'Portable projector', 'Presentation equipment'
  UNION ALL SELECT 'CCS', 'Uninterruptible power supply', 'Power equipment'
  UNION ALL SELECT 'CEA', 'Digital multimeter', 'Electrical instruments'
  UNION ALL SELECT 'CEA', 'Digital oscilloscope', 'Electrical instruments'
  UNION ALL SELECT 'CEA', 'Soldering station', 'Electrical tools'
  UNION ALL SELECT 'CEA', 'Vernier caliper set', 'Measurement tools'
  UNION ALL SELECT 'CEA', 'Laser distance meter', 'Surveying tools'
  UNION ALL SELECT 'CEA', 'Clamp meter', 'Electrical instruments'
  UNION ALL SELECT 'CEA', 'Cordless power drill', 'Workshop tools'
  UNION ALL SELECT 'CEA', 'Arduino engineering kit', 'Engineering kits'
  UNION ALL SELECT 'CEA', 'Construction safety helmet', 'Safety equipment'
  UNION ALL SELECT 'CEA', 'Measuring tape set', 'Surveying tools'
  UNION ALL SELECT 'CHS', 'Stethoscope', 'Clinical equipment'
  UNION ALL SELECT 'CHS', 'Digital blood pressure monitor', 'Clinical equipment'
  UNION ALL SELECT 'CHS', 'Pulse oximeter', 'Clinical equipment'
  UNION ALL SELECT 'CHS', 'Digital clinical thermometer', 'Clinical equipment'
  UNION ALL SELECT 'CHS', 'CPR training manikin', 'Nursing simulation'
  UNION ALL SELECT 'CHS', 'Manual wheelchair', 'Patient care'
  UNION ALL SELECT 'CHS', 'Portable nebulizer', 'Patient care'
  UNION ALL SELECT 'CHS', 'First aid training kit', 'First aid equipment'
  UNION ALL SELECT 'CHS', 'Digital patient weighing scale', 'Clinical equipment'
  UNION ALL SELECT 'CHS', 'Examination lamp', 'Clinical equipment'
  UNION ALL SELECT 'CTDE', 'Laptop computer', 'Teaching technology'
  UNION ALL SELECT 'CTDE', 'Portable projector', 'Teaching technology'
  UNION ALL SELECT 'CTDE', 'Document camera', 'Teaching technology'
  UNION ALL SELECT 'CTDE', 'Interactive presentation tablet', 'Teaching technology'
  UNION ALL SELECT 'CTDE', 'Portable classroom speaker', 'Audio equipment'
  UNION ALL SELECT 'CTDE', 'Wireless teaching microphone', 'Audio equipment'
  UNION ALL SELECT 'CTDE', 'Whiteboard easel', 'Classroom equipment'
  UNION ALL SELECT 'CTDE', 'Science teaching demonstration kit', 'Teaching aids'
  UNION ALL SELECT 'CTDE', 'Mathematics teaching manipulative kit', 'Teaching aids'
  UNION ALL SELECT 'CTDE', 'Classroom response clicker set', 'Teaching technology'
  UNION ALL SELECT 'CTHBM', 'Professional chef knife set', 'Culinary equipment'
  UNION ALL SELECT 'CTHBM', 'Digital food thermometer', 'Culinary equipment'
  UNION ALL SELECT 'CTHBM', 'Portable induction cooker', 'Culinary equipment'
  UNION ALL SELECT 'CTHBM', 'Commercial blender', 'Culinary equipment'
  UNION ALL SELECT 'CTHBM', 'Coffee grinder', 'Food and beverage equipment'
  UNION ALL SELECT 'CTHBM', 'Hotel housekeeping toolkit', 'Hospitality equipment'
  UNION ALL SELECT 'CTHBM', 'Portable luggage scale', 'Tourism equipment'
  UNION ALL SELECT 'CTHBM', 'Banquet serving set', 'Hospitality equipment'
  UNION ALL SELECT 'CTHBM', 'Portable point-of-sale terminal', 'Business equipment'
  UNION ALL SELECT 'CTHBM', 'Digital kitchen scale', 'Culinary equipment'
  UNION ALL SELECT 'GS', 'Laptop computer', 'Research technology'
  UNION ALL SELECT 'GS', 'Portable projector', 'Presentation equipment'
  UNION ALL SELECT 'GS', 'Conference speakerphone', 'Meeting equipment'
  UNION ALL SELECT 'GS', 'HD webcam', 'Research technology'
  UNION ALL SELECT 'GS', 'Portable solid-state drive', 'Research storage'
  UNION ALL SELECT 'GS', 'Digital voice recorder', 'Research equipment'
  UNION ALL SELECT 'GS', 'Camera tripod', 'Research equipment'
  UNION ALL SELECT 'GS', 'Wireless presentation microphone', 'Meeting equipment'
  UNION ALL SELECT 'GS', 'Document camera', 'Presentation equipment'
  UNION ALL SELECT 'GS', 'Laser presentation pointer', 'Presentation equipment'
) AS catalog
JOIN departments ON departments.code = catalog.department_code
WHERE NOT EXISTS (
  SELECT 1
  FROM equipment existing
  WHERE existing.department_id = departments.id
    AND existing.name = catalog.name
);
