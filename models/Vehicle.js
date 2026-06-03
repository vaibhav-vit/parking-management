'use strict';

const db = require('../config/db');

/**
 * Vehicle model.
 * Handles all SQL for both `vehicle_info` (active/parked vehicles)
 * and `update_info` (completed parking sessions with exit dates).
 *
 * PHP original had raw SQL embedded directly in save.php, update.php,
 * delete-inline.php, delete-update.php, and record.php.
 */
const Vehicle = {

  // ─────────────────────────────────────────────
  // vehicle_info  (currently parked vehicles)
  // ─────────────────────────────────────────────

  /**
   * Get all currently parked vehicles.
   * PHP: SELECT * FROM Vehicle_info
   */
  getAllActive: async () => {
    const [rows] = await db.execute(
      'SELECT Owner_name, Vehicle_name, Vehicle_number, Entry_date, Token_number FROM vehicle_info ORDER BY Entry_date DESC'
    );
    return rows;
  },

  /**
   * Count how many vehicles are currently parked.
   * Used for parking space availability display.
   * PHP: $num = mysqli_num_rows($result) on SELECT * FROM Vehicle_info
   */
  countActive: async () => {
    const [rows] = await db.execute('SELECT COUNT(*) AS count FROM vehicle_info');
    return rows[0].count;
  },

  /**
   * Find a single parked vehicle by Token_number.
   * PHP: SELECT * FROM vehicle_info WHERE Token_number = '{$token_number}'
   */
  findByToken: async (tokenNumber) => {
    const [rows] = await db.execute(
      'SELECT Owner_name, Vehicle_name, Vehicle_number, Entry_date, Token_number FROM vehicle_info WHERE Token_number = ?',
      [tokenNumber]
    );
    return rows[0] || null;
  },

  /**
   * Register a new vehicle entry (park a vehicle).
   * PHP: INSERT INTO vehicle_info(Owner_name, Vehicle_name, Vehicle_number, Entry_date, Token_number) VALUES(...)
   * Original used string interpolation (SQL injection risk) – we use prepared statements.
   */
  create: async ({ owner_name, vehicle_name, vehicle_number, entry_date, token_number }) => {
    const [result] = await db.execute(
      'INSERT INTO vehicle_info (Owner_name, Vehicle_name, Vehicle_number, Entry_date, Token_number) VALUES (?, ?, ?, ?, ?)',
      [owner_name, vehicle_name, vehicle_number, entry_date, token_number]
    );
    return result.affectedRows;
  },

  /**
   * Delete a vehicle from vehicle_info by Token_number.
   * Called when the agent logs vehicle exit (moves record to update_info).
   * PHP: DELETE FROM vehicle_info WHERE Token_number = '{$Token_number}'
   */
  deleteByToken: async (tokenNumber) => {
    const [result] = await db.execute(
      'DELETE FROM vehicle_info WHERE Token_number = ?',
      [tokenNumber]
    );
    return result.affectedRows;
  },

  // ─────────────────────────────────────────────
  // update_info  (completed sessions with exit)
  // ─────────────────────────────────────────────

  /**
   * Get all completed parking records (entry + exit).
   * PHP: SELECT * FROM update_info
   */
  getAllCompleted: async () => {
    const [rows] = await db.execute(
      'SELECT Owner_name, Vehicle_name, Vehicle_number, Entry_date, Exit_date, Token_number FROM update_info ORDER BY Exit_date DESC'
    );
    return rows;
  },

  /**
   * Create a completed parking record (vehicle exit).
   * PHP: INSERT INTO update_info(Owner_name, Vehicle_name, Vehicle_number, Entry_date, Exit_date, Token_number) VALUES(...)
   */
  createCompleted: async ({ owner_name, vehicle_name, vehicle_number, entry_date, exit_date, token_number }) => {
    const [result] = await db.execute(
      'INSERT INTO update_info (Owner_name, Vehicle_name, Vehicle_number, Entry_date, Exit_date, Token_number) VALUES (?, ?, ?, ?, ?, ?)',
      [owner_name, vehicle_name, vehicle_number, entry_date, exit_date, token_number]
    );
    return result.affectedRows;
  },

  /**
   * Delete a completed record by Entry_date.
   * PHP: DELETE FROM update_info WHERE Entry_date = '{$Entry_date}'
   * Note: original used Entry_date as the delete key (not ideal but preserved for compatibility).
   */
  deleteCompletedByEntryDate: async (entryDate) => {
    const [result] = await db.execute(
      'DELETE FROM update_info WHERE Entry_date = ?',
      [entryDate]
    );
    return result.affectedRows;
  },

  /**
   * Delete a completed record by Token_number.
   * Additional method for safer deletion.
   */
  deleteCompletedByToken: async (tokenNumber) => {
    const [result] = await db.execute(
      'DELETE FROM update_info WHERE Token_number = ?',
      [tokenNumber]
    );
    return result.affectedRows;
  },
};

module.exports = Vehicle;
