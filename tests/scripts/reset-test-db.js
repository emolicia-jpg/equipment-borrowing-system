
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

dotenv.config({
  path: '.env.test',
  override: true
});

async function resetTestDatabase() {
  if (process.env.DB_NAME !== 'equipment_borrowing_system_test') {
    throw new Error('Refusing to reset a non-test database.');
  }

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  try {
    await connection.query('SET FOREIGN_KEY_CHECKS = 0');

    const [tables] = await connection.query('SHOW TABLES');

    for (const row of tables) {
      const tableName = Object.values(row)[0];
      await connection.query(`TRUNCATE TABLE \`${tableName}\``);
    }

    await connection.query('SET FOREIGN_KEY_CHECKS = 1');

    // Create test department
    const [department] = await connection.query(
      `INSERT INTO departments (code, name)
       VALUES (?, ?)`,
      ['TEST', 'Test Department']
    );

    const departmentId = department.insertId;

    // Create test users
    const passwordHash = await bcrypt.hash('TestPass123!', 10);

    const users = [
      ['Test Student', 'student@my.cspc.edu.ph', 'student'],
      ['Test Faculty', 'faculty@cspc.edu.ph', 'faculty'],
      ['Test Custodian', 'custodian@cspc.edu.ph', 'custodian'],
      ['Test Admin', 'admin@cspc.edu.ph', 'admin'],
      ['Another Student', 'student2@my.cspc.edu.ph', 'student']
    ];

    for (const [name, email, role] of users) {
      await connection.query(
        `INSERT INTO users
         (full_name, email, password_hash, role, department_id)
         VALUES (?, ?, ?, ?, ?)`,
        [name, email, passwordHash, role, departmentId]
      );
    }

    // Create test equipment
    await connection.query(
`INSERT INTO equipment
 (name, category, total_quantity, available_qty,
  \`condition\`, status, department_id)
 VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ['Test Laptop', 'Computer', 5, 5, 'Good', 'Available', departmentId]
    );

    console.log('Test database reset and seeded successfully.');
  } finally {
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');
    await connection.end();
  }
}

resetTestDatabase().catch(error => {
  console.error('Test database reset failed:', error);
  process.exitCode = 1;
});
