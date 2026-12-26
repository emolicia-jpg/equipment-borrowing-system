USE equipment_borrowing_system;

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
