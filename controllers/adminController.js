'use strict';

const User    = require('../models/User');
const Admin   = require('../models/Admin');
const Vehicle = require('../models/Vehicle');

/**
 * Admin Controller
 * Replaces: admin/index.php
 *
 * The original admin dashboard was essentially a stub ("hii admin login page").
 * This implementation provides a full dashboard with:
 *  - system statistics
 *  - user listing
 *  - vehicle summary
 */

// ─────────────────────────────────────────────
// GET  /admin/dashboard
// PHP: admin/index.php
// ─────────────────────────────────────────────
exports.getDashboard = async (req, res) => {
  try {
    const [users, admins, activeVehicles, completedRecords] = await Promise.all([
      User.getAll(),
      Admin.getAll(),
      Vehicle.getAllActive(),
      Vehicle.getAllCompleted(),
    ]);

    const agentCount = users.filter(u => u.user_type === 1).length;
    const userCount  = users.filter(u => u.user_type === 0).length;

    res.render('admin/dashboard', {
      title:            'Admin Dashboard',
      adminEmail:       req.session.username,
      users,
      admins,
      activeVehicles,
      completedRecords,
      stats: {
        totalUsers:       users.length,
        agents:           agentCount,
        publicUsers:      userCount,
        totalAdmins:      admins.length,
        parkedNow:        activeVehicles.length,
        totalSessions:    completedRecords.length,
      },
      error:   req.flash('error'),
      success: req.flash('success'),
    });

  } catch (err) {
    console.error('Admin dashboard error:', err);
    req.flash('error', 'Failed to load admin dashboard.');
    res.redirect('/admin/login');
  }
};

// ─────────────────────────────────────────────
// GET  /admin/users
// List all registered users
// ─────────────────────────────────────────────
exports.getUsers = async (req, res) => {
  try {
    const users = await User.getAll();
    res.render('admin/users', {
      title:      'All Users',
      adminEmail: req.session.username,
      users,
      error:      req.flash('error'),
      success:    req.flash('success'),
    });
  } catch (err) {
    console.error('Admin get users error:', err);
    req.flash('error', 'Failed to load users.');
    res.redirect('/admin/dashboard');
  }
};

// ─────────────────────────────────────────────
// GET  /admin/vehicles
// List all currently parked vehicles
// ─────────────────────────────────────────────
exports.getVehicles = async (req, res) => {
  try {
    const [active, completed] = await Promise.all([
      Vehicle.getAllActive(),
      Vehicle.getAllCompleted(),
    ]);

    res.render('admin/vehicles', {
      title:      'Vehicle Reports',
      adminEmail: req.session.username,
      active,
      completed,
      error:      req.flash('error'),
      success:    req.flash('success'),
    });
  } catch (err) {
    console.error('Admin get vehicles error:', err);
    req.flash('error', 'Failed to load vehicle data.');
    res.redirect('/admin/dashboard');
  }
};
