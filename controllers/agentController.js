'use strict';

const bcrypt  = require('bcryptjs');
const Vehicle = require('../models/Vehicle');
const Admin   = require('../models/Admin');

const TOTAL_PARKING_SPACES = 50; // matches original hardcoded value
const SALT_ROUNDS = 10;

/**
 * Agent Controller
 * Replaces:
 *   agent/index.php          → getDashboard
 *   agent/save.php           → postRegisterVehicle
 *   agent/update.php         → getUpdateExit  (show exit form)
 *   agent/updatesave.php     → postUpdateExit (save exit)
 *   agent/delete-inline.php  → deleteVehicle
 *   agent/record.php         → getRecords
 *   agent/delete-update.php  → deleteRecord
 *   agent/admin.php          → getMakeAdmin  (show form)
 *   agent/registration.php   → postMakeAdmin (save admin)
 *   agent/logout.php         → (handled in authController.logout)
 */

// ─────────────────────────────────────────────
// GET  /agent/dashboard
// PHP: agent/index.php
// Shows registration form + live parking data + vehicle table
// ─────────────────────────────────────────────
exports.getDashboard = async (req, res) => {
  try {
    const vehicles    = await Vehicle.getAllActive();
    const parkedCount = await Vehicle.countActive();

    res.render('agent/dashboard', {
      title:        'Agent Dashboard',
      username:     req.session.username,
      vehicles,
      parkedCount,
      totalSpaces:  TOTAL_PARKING_SPACES,
      available:    TOTAL_PARKING_SPACES - parkedCount,
      isFull:       parkedCount >= TOTAL_PARKING_SPACES,
      error:        req.flash('error'),
      success:      req.flash('success'),
    });
  } catch (err) {
    console.error('Agent dashboard error:', err);
    req.flash('error', 'Failed to load dashboard.');
    res.redirect('/login');
  }
};

// ─────────────────────────────────────────────
// POST /agent/vehicles
// PHP: agent/save.php
// Register (park) a new vehicle
// ─────────────────────────────────────────────
exports.postRegisterVehicle = async (req, res) => {
  const { owner_name, vehicle_name, vehicle_number, entry_date, Token } = req.body;
  const token_number = parseInt(Token, 10);

  try {
    // Check parking capacity
    const parkedCount = await Vehicle.countActive();
    if (parkedCount >= TOTAL_PARKING_SPACES) {
      req.flash('error', 'No parking space available.');
      return res.redirect('/agent/dashboard');
    }

    if (!owner_name || !vehicle_name || !vehicle_number || !entry_date || !token_number) {
      req.flash('error', 'All fields are required.');
      return res.redirect('/agent/dashboard');
    }

    // PHP: INSERT INTO vehicle_info(...) VALUES(...)
    await Vehicle.create({ owner_name, vehicle_name, vehicle_number, entry_date, token_number });

    req.flash('success', 'Vehicle registered successfully.');
    return res.redirect('/agent/dashboard');

  } catch (err) {
    console.error('Register vehicle error:', err);
    req.flash('error', 'Failed to register vehicle. Token number may already exist.');
    return res.redirect('/agent/dashboard');
  }
};

// ─────────────────────────────────────────────
// GET  /agent/vehicles/:token/exit
// PHP: agent/update.php  (shows the exit date form)
// ─────────────────────────────────────────────
exports.getUpdateExit = async (req, res) => {
  const { token } = req.params;

  try {
    // PHP: SELECT * FROM vehicle_info WHERE Token_number = '{$token_number}'
    const vehicle = await Vehicle.findByToken(token);

    if (!vehicle) {
      req.flash('error', 'Vehicle not found.');
      return res.redirect('/agent/dashboard');
    }

    res.render('agent/update', {
      title:    'Update Exit Date',
      username: req.session.username,
      vehicle,
      error:    req.flash('error'),
      success:  req.flash('success'),
    });

  } catch (err) {
    console.error('Get update exit error:', err);
    req.flash('error', 'Failed to load update form.');
    return res.redirect('/agent/dashboard');
  }
};

// ─────────────────────────────────────────────
// POST /agent/vehicles/:token/exit
// PHP: agent/updatesave.php
// Record vehicle exit: inserts into update_info + deletes from vehicle_info
// ─────────────────────────────────────────────
exports.postUpdateExit = async (req, res) => {
  const { owner_name, vehicle_name, vehicle_number, entry_date, exit_date, Token } = req.body;
  const token_number = parseInt(Token, 10);

  try {
    if (!exit_date) {
      req.flash('error', 'Exit date is required.');
      return res.redirect(`/agent/vehicles/${token_number}/exit`);
    }

    // PHP: INSERT INTO update_info(Owner_name, ...) VALUES(...)
    await Vehicle.createCompleted({
      owner_name,
      vehicle_name,
      vehicle_number,
      entry_date,
      exit_date,
      token_number,
    });

    // Remove from active parking (PHP did NOT delete from vehicle_info in updatesave.php,
    // but logically the vehicle has exited, so we delete it here for data consistency)
    await Vehicle.deleteByToken(token_number);

    req.flash('success', 'Exit recorded successfully.');
    return res.redirect('/agent/records');

  } catch (err) {
    console.error('Post update exit error:', err);
    req.flash('error', 'Failed to record exit.');
    return res.redirect(`/agent/vehicles/${token_number}/exit`);
  }
};

// ─────────────────────────────────────────────
// GET  /agent/vehicles/:token/delete
// PHP: agent/delete-inline.php
// Delete a currently-parked vehicle by token number
// ─────────────────────────────────────────────
exports.deleteVehicle = async (req, res) => {
  const { token } = req.params;

  try {
    // PHP: DELETE FROM vehicle_info WHERE Token_number = '{$Token_number}'
    await Vehicle.deleteByToken(token);

    req.flash('success', 'Vehicle record deleted.');
    return res.redirect('/agent/dashboard');

  } catch (err) {
    console.error('Delete vehicle error:', err);
    req.flash('error', 'Failed to delete vehicle.');
    return res.redirect('/agent/dashboard');
  }
};

// ─────────────────────────────────────────────
// GET  /agent/records
// PHP: agent/record.php
// Shows all completed parking records (entry + exit)
// ─────────────────────────────────────────────
exports.getRecords = async (req, res) => {
  try {
    // PHP: SELECT * FROM update_info
    const records = await Vehicle.getAllCompleted();

    res.render('agent/records', {
      title:    'All Records',
      username: req.session.username,
      records,
      error:    req.flash('error'),
      success:  req.flash('success'),
    });

  } catch (err) {
    console.error('Get records error:', err);
    req.flash('error', 'Failed to load records.');
    return res.redirect('/agent/dashboard');
  }
};

// ─────────────────────────────────────────────
// GET  /agent/records/delete
// PHP: agent/delete-update.php
// Delete a completed record by entry_date (preserving original behaviour)
// ─────────────────────────────────────────────
exports.deleteRecord = async (req, res) => {
  const { entry_date } = req.query;

  try {
    if (!entry_date) {
      req.flash('error', 'Missing entry date.');
      return res.redirect('/agent/records');
    }

    // PHP: DELETE FROM update_info WHERE Entry_date = '{$Entry_date}'
    await Vehicle.deleteCompletedByEntryDate(entry_date);

    req.flash('success', 'Record deleted.');
    return res.redirect('/agent/records');

  } catch (err) {
    console.error('Delete record error:', err);
    req.flash('error', 'Failed to delete record.');
    return res.redirect('/agent/records');
  }
};

// ─────────────────────────────────────────────
// GET  /agent/make-admin
// PHP: agent/admin.php  (show form)
// ─────────────────────────────────────────────
exports.getMakeAdmin = (req, res) => {
  res.render('agent/make-admin', {
    title:    'Make Parking Admin',
    username: req.session.username,
    error:    req.flash('error'),
    success:  req.flash('success'),
  });
};

// ─────────────────────────────────────────────
// POST /agent/make-admin
// PHP: agent/registration.php
// Create a new admin account (improved: uses bcrypt + email instead of plaintext)
// ─────────────────────────────────────────────
exports.postMakeAdmin = async (req, res) => {
  const { username: email, password, 'co-password': coPassword } = req.body;

  if (!password || !coPassword || !email) {
    req.flash('error', 'All fields are required.');
    return res.redirect('/agent/make-admin');
  }

  if (password !== coPassword) {
    req.flash('error', 'Your confirm and password is not same!');
    return res.redirect('/agent/make-admin');
  }

  try {
    // PHP: SELECT * FROM admin WHERE username = ? && password = ?  (existence check)
    const exists = await Admin.existsByEmail(email);
    if (exists) {
      req.flash('error', 'You have already exist in database.');
      return res.redirect('/agent/make-admin');
    }

    // Hash password before storing (PHP original stored plaintext – security improvement)
    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    await Admin.create({ email, password: hashed });

    req.flash('success', 'Admin account created successfully.');
    return res.redirect('/agent/dashboard');

  } catch (err) {
    console.error('Make admin error:', err);
    req.flash('error', 'Failed to create admin account.');
    return res.redirect('/agent/make-admin');
  }
};
