'use strict';

const express      = require('express');
const router       = express.Router();
const authCtrl     = require('../controllers/authController');
const { isGuest, isAdminGuest } = require('../middleware/auth');

/**
 * Auth Routes
 * Maps PHP files → Express routes:
 *
 *  login.php         →  GET/POST  /login
 *  signup.php        →  GET/POST  /signup
 *  logout.php        →  GET       /logout
 *  admin/login.php   →  GET/POST  /admin/login
 *  (admin logout)    →  GET       /admin/logout
 */

// User & Agent auth
router.get('/login',   isGuest,      authCtrl.getLogin);
router.post('/login',  isGuest,      authCtrl.postLogin);
router.get('/signup',  isGuest,      authCtrl.getSignup);
router.post('/signup', isGuest,      authCtrl.postSignup);
router.get('/logout',                authCtrl.logout);

// Admin auth
router.get('/admin/login',   isAdminGuest, authCtrl.getAdminLogin);
router.post('/admin/login',  isAdminGuest, authCtrl.postAdminLogin);
router.get('/admin/logout',              authCtrl.adminLogout);

module.exports = router;
