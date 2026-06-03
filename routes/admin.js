'use strict';

const express    = require('express');
const router     = express.Router();
const adminCtrl  = require('../controllers/adminController');
const { isAdmin } = require('../middleware/auth');

/**
 * Admin Routes
 * All routes protected by isAdmin middleware (user_type === 'admin').
 *
 * PHP file → Express route mapping:
 *   admin/index.php  →  GET /admin/dashboard
 */

router.get('/dashboard',  isAdmin, adminCtrl.getDashboard);
router.get('/users',      isAdmin, adminCtrl.getUsers);
router.get('/vehicles',   isAdmin, adminCtrl.getVehicles);

module.exports = router;
