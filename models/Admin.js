'use strict';

const db = require('../config/db');

/**
 * Admin model.
 * Encapsulates all SQL queries that touch the `admin` table.
 * The `admin` table stores a single super-admin account (email + bcrypt password).
 *
 * PHP original: SELECT password FROM admin WHERE email = ?
 */
const Admin = {

  /**
   * Find admin by email.
   * Used during admin login to retrieve the hashed password for bcrypt comparison.
   * PHP: $stmt = $conn->prepare("SELECT password FROM admin WHERE email = ?");
   */
  findByEmail: async (email) => {
    const [rows] = await db.execute(
      'SELECT id, email, password FROM admin WHERE email = ?',
      [email]
    );
    return rows[0] || null;
  },

  /**
   * Create a new admin entry.
   * Used by the agent "Make Parking Admin" form.
   * PHP original stored plaintext passwords – we store bcrypt hashes here.
   */
  create: async ({ email, password }) => {
    const [result] = await db.execute(
      'INSERT INTO admin (email, password, created_at, updated_at) VALUES (?, ?, CURDATE(), NOW())',
      [email, password]
    );
    return result.insertId;
  },

  /**
   * Check if admin already exists by email.
   * PHP: SELECT * FROM admin where username = ? && password = ?
   * We improved this to use email instead of plaintext password check.
   */
  existsByEmail: async (email) => {
    const [rows] = await db.execute(
      'SELECT id FROM admin WHERE email = ?',
      [email]
    );
    return rows.length > 0;
  },

  /**
   * Get all admins.
   */
  getAll: async () => {
    const [rows] = await db.execute(
      'SELECT id, email, created_at, updated_at FROM admin ORDER BY created_at DESC'
    );
    return rows;
  },
};

module.exports = Admin;
