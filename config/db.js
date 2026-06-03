'use strict';

const mysql = require('mysql2/promise');
require('dotenv').config();

/**
 * MySQL2 connection pool.
 * Using a pool (not a single connection) for production-grade concurrency.
 * mysql2/promise wraps every query in a native Promise – no callbacks needed.
 */
const pool = mysql.createPool({
  host:               process.env.DB_HOST     || 'localhost',
  user:               process.env.DB_USER     || 'root',
  password:           process.env.DB_PASSWORD || '',
  database:           process.env.DB_NAME     || 'parking_project',
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
  timezone:           '+00:00',
  // Automatically parse DATE/DATETIME columns into JS Date objects
  dateStrings:        false,
});

/**
 * Verify the pool can reach the database at startup.
 * Logs success or the error and exits so the developer sees the problem
 * immediately rather than getting mysterious request failures later.
 */
(async () => {
  try {
    const conn = await pool.getConnection();
    console.log(`✅  MySQL connected  →  ${process.env.DB_NAME || 'parking_project'}`);
    conn.release();
  } catch (err) {
    console.error('❌  MySQL connection failed:', err.message);
    process.exit(1);
  }
})();

module.exports = pool;
