const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
require('dotenv').config();

// The database and tables are created in phpMyAdmin (schema.sql or the migration script).
// This file only connects to it and creates one demo account per supported account type.
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'true' ? {} : undefined,
  waitForConnections: true,
  connectionLimit: 10
});

// Teacher accounts use the existing "faculty" role. Removing an entry here does not delete existing users.
const DEMO_USERS = [
  ['Janelle Dela Cruz',        'janelle@my.cspc.edu.ph',     'student123',     'student'],
  ['Demo Instructor',          'instructor@cspc.edu.ph',     'instructor123',  'faculty'],
  ['College Dean',             'dean@cspc.edu.ph',           'dean123',        'dean'],
  ['System Admin',             'admin@cspc.edu.ph',          'admin123',       'admin']
];
const LEGACY_DEMO_EMAILS = {
  'instructor@cspc.edu.ph': 'instructor@my.cspc.edu.ph',
  'dean@cspc.edu.ph': 'dean@my.cspc.edu.ph',
  'admin@cspc.edu.ph': 'admin@my.cspc.edu.ph'
};

async function ensureUser(name, email, plainPassword, role, departmentId) {
  const emailPattern = role === 'student'
    ? /^[^\s@]+@my\.cspc\.edu\.ph$/i
    : /^[^\s@]+@cspc\.edu\.ph$/i;
  if (!emailPattern.test(email.trim())) {
    console.warn(`Skipping demo ${role} account with an email address that does not match its account type.`);
    return;
  }
  email = email.trim().toLowerCase();
  const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (rows.length) return;
  const legacyEmail = LEGACY_DEMO_EMAILS[email];
  if (legacyEmail) {
    const [legacyRows] = await pool.query(
      'SELECT id FROM users WHERE email = ? AND role = ?',
      [legacyEmail, role]
    );
    if (legacyRows.length) {
      await pool.query('UPDATE users SET email = ? WHERE id = ?', [email, legacyRows[0].id]);
      console.log(`Updated the ${role} demo account email to ${email}.`);
      return;
    }
  }
  const hash = await bcrypt.hash(plainPassword, 10);
  await pool.query(
    'INSERT INTO users (full_name, email, password_hash, role, department_id) VALUES (?, ?, ?, ?, ?)',
    [name, email, hash, role, departmentId]
  );
}

const ready = (async () => {
  if (process.env.NODE_ENV === 'test') {
    await pool.query('SELECT 1');
    console.log('Test database connected. Demo account initialization skipped.');
    return;
  }
  await pool.query('SELECT 1'); // test connection
  const [departments] = await pool.query('SELECT id FROM departments WHERE code = ?', ['CCS']);
  if (!departments.length) {
    throw new Error('The CCS department is missing. Run schema.sql or the required migrations in phpMyAdmin.');
  }
  for (const [name, email, pass, role] of DEMO_USERS) {
    await ensureUser(name, email, pass, role, departments[0].id);
  }
  console.log('MySQL connected and demo accounts are ready.');
})().catch((err) => {
  console.error(
    'Unable to initialize MySQL. Check that MySQL is running, DB_NAME matches your phpMyAdmin database, and the required schema migration has been applied.',
    err
  );
});

/* sqlite3-style wrapper so existing routes using
   db.get / db.all / db.run(sql, params, callback) keep working.
   In db.run callbacks, `this.lastID` and `this.changes` are available. */
function normalize(params, callback) {
  if (typeof params === 'function') return [[], params];
  return [params || [], callback];
}

const db = {
  ready,

  async end() {
    await pool.end();
  },

  get(sql, params, callback) {
    [params, callback] = normalize(params, callback);
    ready
      .then(() => pool.query(sql, params))
      .then(([rows]) => callback && callback(null, rows[0]))
      .catch((err) => callback && callback(err));
  },

  all(sql, params, callback) {
    [params, callback] = normalize(params, callback);
    ready
      .then(() => pool.query(sql, params))
      .then(([rows]) => callback && callback(null, rows))
      .catch((err) => callback && callback(err));
  },

  run(sql, params, callback) {
    [params, callback] = normalize(params, callback);
    ready
      .then(() => pool.query(sql, params))
      .then(([result]) => {
        if (callback) {
          callback.call({ lastID: result.insertId, changes: result.affectedRows }, null);
        }
      })
      .catch((err) => callback && callback.call({}, err));
  },

  // Promise style for new code: const [rows] = await db.query(sql, params)
  async query(sql, params) {
    await ready;
    return pool.query(sql, params);
  },

  async transaction(work) {
    await ready;
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const result = await work(connection);
      await connection.commit();
      return result;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  }
};

module.exports = db;