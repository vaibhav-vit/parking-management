'use strict';

const bcrypt = require('bcryptjs');
const User   = require('../models/User');
const Admin  = require('../models/Admin');

const SALT_ROUNDS = 10;

/**
 * Auth Controller
 * Replaces: login.php, signup.php, logout.php, admin/login.php
 *
 * PHP used password_verify() / password_hash() which produce bcrypt hashes.
 * bcryptjs is 100% compatible with PHP's PASSWORD_DEFAULT (bcrypt).
 * Existing hashed passwords from the DB will verify correctly.
 */

// ─────────────────────────────────────────────
// GET  /login  →  show login page
// PHP: login.php  (the HTML portion)
// ─────────────────────────────────────────────
exports.getLogin = (req, res) => {
  res.render('auth/login', {
    title:   'Sign In',
    error:   req.flash('error'),
    success: req.flash('success'),
    old:     {},   // repopulate form on error
  });
};

// ─────────────────────────────────────────────
// POST /login  →  authenticate user or agent
// PHP: login.php  (the form processing block)
// ─────────────────────────────────────────────
exports.postLogin = async (req, res) => {
  const { username, password, user_type } = req.body;
  const userType = parseInt(user_type, 10) || 0;  // 0=user, 1=agent

  try {
    // Replaces: $stmt->bind_param("si", $username, $user_type);
    const user = await User.findByUsernameAndType(username, userType);

    if (!user) {
      req.flash('error', 'Invalid username or password.');
      return res.render('auth/login', {
        title: 'Sign In',
        error:   req.flash('error'),
        success: [],
        old: { username, user_type: userType },
      });
    }

    // Replaces: password_verify($password, $hashed_password)
    // bcryptjs.compare works with PHP PASSWORD_DEFAULT hashes
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      req.flash('error', 'Invalid username or password.');
      return res.render('auth/login', {
        title: 'Sign In',
        error:   req.flash('error'),
        success: [],
        old: { username, user_type: userType },
      });
    }

    // Replaces: $_SESSION["user_id"] = $user_id; etc.
    req.session.user_id   = user.id;
    req.session.username  = user.username;
    req.session.name      = user.name;
    req.session.email     = user.email;
    req.session.user_type = user.user_type;

    // Redirect based on user_type (same logic as PHP)
    if (user.user_type === 1) {
      return res.redirect('/agent/dashboard');
    }
    return res.redirect('/');

  } catch (err) {
    console.error('Login error:', err);
    req.flash('error', 'An error occurred. Please try again.');
    return res.redirect('/login');
  }
};

// ─────────────────────────────────────────────
// GET  /signup  →  show registration page
// PHP: signup.php  (HTML portion)
// ─────────────────────────────────────────────
exports.getSignup = (req, res) => {
  res.render('auth/signup', {
    title:   'Register',
    error:   req.flash('error'),
    success: req.flash('success'),
    old:     {},
  });
};

// ─────────────────────────────────────────────
// POST /signup  →  create new user
// PHP: signup.php  (form processing block)
// ─────────────────────────────────────────────
exports.postSignup = async (req, res) => {
  const { username, email, password, confirm_password, user_type } = req.body;
  const userType = parseInt(user_type, 10) || 0;

  // Validation (PHP: if (empty($username) || ... )
  if (!username || !email || !password || !confirm_password) {
    req.flash('error', 'All fields are required.');
    return res.render('auth/signup', {
      title: 'Register',
      error:   req.flash('error'),
      success: [],
      old: { username, email, user_type: userType },
    });
  }

  if (password !== confirm_password) {
    req.flash('error', 'Passwords do not match.');
    return res.render('auth/signup', {
      title: 'Register',
      error:   req.flash('error'),
      success: [],
      old: { username, email, user_type: userType },
    });
  }

  try {
    // Check for duplicate username
    const existingUsername = await User.findByUsername(username);
    if (existingUsername) {
      req.flash('error', 'Username already taken.');
      return res.render('auth/signup', {
        title: 'Register',
        error:   req.flash('error'),
        success: [],
        old: { username, email, user_type: userType },
      });
    }

    // Check for duplicate email
    const existingEmail = await User.findByEmail(email);
    if (existingEmail) {
      req.flash('error', 'Email already registered.');
      return res.render('auth/signup', {
        title: 'Register',
        error:   req.flash('error'),
        success: [],
        old: { username, email, user_type: userType },
      });
    }

    // Hash password – replaces: password_hash($password, PASSWORD_DEFAULT)
    const hashed = await bcrypt.hash(password, SALT_ROUNDS);

    // Insert user – replaces: INSERT INTO users (username, email, password, user_type) VALUES (...)
    await User.create({ username, email, password: hashed, user_type: userType });

    req.flash('success', 'Account created successfully! Please log in.');
    return res.redirect('/login');

  } catch (err) {
    console.error('Signup error:', err);
    req.flash('error', 'Registration failed. Please try again.');
    return res.redirect('/signup');
  }
};

// ─────────────────────────────────────────────
// GET  /logout  →  destroy session
// PHP: logout.php  →  session_destroy(); header("Location: /login");
// ─────────────────────────────────────────────
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) console.error('Session destroy error:', err);
    res.redirect('/login');
  });
};

// ─────────────────────────────────────────────
// GET  /admin/login  →  show admin login form
// PHP: admin/login.php  (HTML portion)
// ─────────────────────────────────────────────
exports.getAdminLogin = (req, res) => {
  res.render('admin/login', {
    title: 'Admin Sign In',
    error:   req.flash('error'),
    success: req.flash('success'),
  });
};

// ─────────────────────────────────────────────
// POST /admin/login  →  authenticate admin
// PHP: admin/login.php  (form processing block)
// Admin logs in with email (not username)
// ─────────────────────────────────────────────
exports.postAdminLogin = async (req, res) => {
  const { username: email, password } = req.body;  // field is named 'username' in the form

  try {
    // PHP: SELECT password FROM admin WHERE email = ?
    const admin = await Admin.findByEmail(email);

    if (!admin) {
      req.flash('error', 'Invalid email or password.');
      return res.redirect('/admin/login');
    }

    const match = await bcrypt.compare(password, admin.password);

    if (!match) {
      req.flash('error', 'Invalid email or password.');
      return res.redirect('/admin/login');
    }

    // PHP: $_SESSION["user_type"] = 'admin';
    req.session.username  = email;
    req.session.user_type = 'admin';
    req.session.admin_id  = admin.id;

    return res.redirect('/admin/dashboard');

  } catch (err) {
    console.error('Admin login error:', err);
    req.flash('error', 'An error occurred. Please try again.');
    return res.redirect('/admin/login');
  }
};

// ─────────────────────────────────────────────
// GET  /admin/logout  →  destroy admin session
// ─────────────────────────────────────────────
exports.adminLogout = (req, res) => {
  req.session.destroy((err) => {
    if (err) console.error('Session destroy error:', err);
    res.redirect('/admin/login');
  });
};
