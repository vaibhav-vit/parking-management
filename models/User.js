'use strict';

const db = require('../config/db');

/**
 * User model.
 * Encapsulates all SQL queries that touch the `users` table.
 * PHP original embedded raw mysqli calls in each .php file.
 * Here we centralise them following the MVC pattern.
 */
const User = {

  /**
   * Find a user by username AND user_type.
   * PHP: SELECT id, name, email, password FROM users WHERE username = ? AND user_type = ?
   * Returns the first matching row or null.
   */
  findByUsernameAndType: async (username, userType) => {
    const [rows] = await db.execute(
      'SELECT id, name, email, username, password, user_type FROM users WHERE username = ? AND user_type = ?',
      [username, userType]
    );
    return rows[0] || null;
  },

  /**
   * Find a user by email (used for uniqueness checks during signup).
   */
  findByEmail: async (email) => {
    const [rows] = await db.execute(
      'SELECT id, email FROM users WHERE email = ?',
      [email]
    );
    return rows[0] || null;
  },

  /**
   * Find a user by username only (used for uniqueness checks during signup).
   */
  findByUsername: async (username) => {
    const [rows] = await db.execute(
      'SELECT id, username FROM users WHERE username = ?',
      [username]
    );
    return rows[0] || null;
  },

  /**
   * Create a new user.
   * PHP: INSERT INTO users (username, email, password, user_type) VALUES (?, ?, ?, ?)
   * name defaults to 'Public User' as per the original schema DEFAULT value.
   */
  create: async ({ username, email, password, user_type, name = 'Public User' }) => {
    const [result] = await db.execute(
      'INSERT INTO users (name, username, email, password, user_type) VALUES (?, ?, ?, ?, ?)',
      [name, username, email, password, user_type]
    );
    return result.insertId;
  },

  /**
   * Get all users (useful for admin panel).
   */
  getAll: async () => {
    const [rows] = await db.execute(
      'SELECT id, name, username, email, user_type, created_at FROM users ORDER BY created_at DESC'
    );
    return rows;
  },

  /**
   * Find user by id.
   */
  findById: async (id) => {
    const [rows] = await db.execute(
      'SELECT id, name, username, email, user_type, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  },
};

module.exports = User;
