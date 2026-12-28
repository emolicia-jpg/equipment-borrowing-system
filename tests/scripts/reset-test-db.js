
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

dotenv.config({ path: '.env.test', override: true });

async function resetTestDatabase() {
  if (process.env.DB_NAME !== 'equipment_borrowing_system_test') {
    throw new Error(`Refusing to reset ${process.env.DB_NAME} — tests must use equipment_borrowing_system_test`);
  }

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: true
  });

  try {
    await connection.query('SET FOREIGN_KEY_CHECKS = 0');
    const [tables] = await connection.query('SHOW TABLES');
    for (const row of tables) {
      await connection.query(`DROP TABLE IF EXISTS \`${Object.values(row)[0]}\``);
    }
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');

    await connection.query(`
      CREATE TABLE departments (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(20) NOT NULL UNIQUE,
        name VARCHAR(120) NOT NULL UNIQUE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      CREATE TABLE users (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        full_name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(32) NOT NULL,
        department_id INT NOT NULL,
        CONSTRAINT fk_test_users_department FOREIGN KEY (department_id) REFERENCES departments(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      CREATE TABLE equipment (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        category VARCHAR(80) NOT NULL,
        total_quantity INT UNSIGNED NOT NULL,
        available_qty INT UNSIGNED NOT NULL,
        \`condition\` VARCHAR(40) NOT NULL DEFAULT 'Good',
        status VARCHAR(20) NOT NULL DEFAULT 'Available',
        department_id INT NOT NULL,
        CONSTRAINT fk_test_equipment_department FOREIGN KEY (department_id) REFERENCES departments(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      CREATE TABLE borrow_requests (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        equipment_id INT NOT NULL,
        department_id INT NOT NULL,
        request_note VARCHAR(500) NOT NULL,
        quantity INT UNSIGNED NOT NULL,
        requested_start_date DATE NOT NULL,
        requested_start_time TIME NOT NULL,
        requested_due_date DATE NOT NULL,
        requested_due_time TIME NOT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'pending',
        pre_condition VARCHAR(100) NULL,
        post_condition VARCHAR(100) NULL,
        decision_note TEXT NULL,
        approved_by INT NULL,
        approved_at TIMESTAMP NULL,
        borrowed_at TIMESTAMP NULL,
        returned_at TIMESTAMP NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      CREATE TABLE return_submissions (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        request_id INT NOT NULL,
        return_condition VARCHAR(40) NOT NULL,
        remarks TEXT NULL,
        photo_path VARCHAR(255) NOT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'pending',
        submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      CREATE TABLE audit_logs (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        actor_user_id INT NULL,
        actor_role VARCHAR(32) NOT NULL,
        department_id INT NULL,
        action VARCHAR(80) NOT NULL,
        entity_type VARCHAR(40) NOT NULL,
        entity_id BIGINT NULL,
        details TEXT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      CREATE TABLE notifications (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        request_id INT NULL,
        notification_type VARCHAR(40) NOT NULL,
        message VARCHAR(500) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        read_at TIMESTAMP NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await connection.query(
      'INSERT INTO departments (id, code, name) VALUES (1, ?, ?)',
      ['CCS', 'College of Computer Studies']
    );

    const hash = await bcrypt.hash('test-password', 10);
    await connection.query(
      `INSERT INTO users (id, full_name, email, password_hash, role, department_id) VALUES
        (1, 'Ana Reyes', 's1@my.cspc.edu.ph', ?, 'student', 1),
        (2, 'Marco Villanueva', 's2@my.cspc.edu.ph', ?, 'student', 1),
        (3, 'Liza Bautista', 'staff1@cspc.edu.ph', ?, 'admin', 1),
        (4, 'Jun Ocampo', 's3@my.cspc.edu.ph', ?, 'student', 1)`,
      [hash, hash, hash, hash]
    );

    await connection.query(
      `INSERT INTO equipment
        (id, name, category, total_quantity, available_qty, \`condition\`, status, department_id)
       VALUES (1, 'Laptop computer', 'Computing equipment', 5, 5, 'Good', 'Available', 1)`
    );
    await connection.query(
      `INSERT INTO borrow_requests
        (id, user_id, equipment_id, department_id, request_note, quantity,
         requested_start_date, requested_start_time, requested_due_date, requested_due_time, status)
       VALUES
        (7, 1, 1, 1, 'scholarship application', 1, '2026-12-27', '08:00:00', '2026-12-28', '17:00:00', 'pending'),
        (12, 2, 1, 1, 'transfer to another school', 1, '2026-12-27', '08:00:00', '2026-12-28', '17:00:00', 'processing')`
    );
  } finally {
    await connection.end();
  }
}

module.exports = resetTestDatabase;
