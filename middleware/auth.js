'use strict';

/**
 * Authentication middleware.
 * PHP original used $_SESSION checks at the top of every PHP file.
 * Here we centralise those checks so routes stay clean.
 *
 * User types (mirrors `user_type` column in `users` table):
 *   0  → regular public user
 *   1  → agent  (parking lot operator)
 *  'admin' → admin (stored as string in session, sourced from `admin` table)
 */

/**
 * isLoggedIn – generic guard: any authenticated session.
 * Mirrors: if (!isset($_SESSION["username"])) { header("Location: /login"); }
 */
const isLoggedIn = (req, res, next) => {
  if (req.session && req.session.username) {
    return next();
  }
  req.flash('error', 'Please log in to continue.');
  return res.redirect('/login');
};

/**
 * isAgent – only allows users with user_type === 1 (agents).
 * Mirrors: if ($_SESSION['user_type'] != 1) { header("Location: /login"); }
 */
const isAgent = (req, res, next) => {
  if (req.session && req.session.username && req.session.user_type === 1) {
    return next();
  }
  req.flash('error', 'Access denied. Agent login required.');
  return res.redirect('/login');
};

/**
 * isAdmin – only allows users with user_type === 'admin'.
 * Mirrors: if ($_SESSION["user_type"] !== 'admin') { header("Location: /admin/login"); }
 */
const isAdmin = (req, res, next) => {
  if (req.session && req.session.username && req.session.user_type === 'admin') {
    return next();
  }
  req.flash('error', 'Access denied. Admin login required.');
  return res.redirect('/admin/login');
};

/**
 * isGuest – redirects already-authenticated users away from login/signup pages.
 * Mirrors: if (isset($_SESSION["username"])) { header("Location: /index.php"); }
 */
const isGuest = (req, res, next) => {
  if (!req.session || !req.session.username) {
    return next();
  }
  // Redirect based on role (same logic as PHP original)
  if (req.session.user_type === 'admin') {
    return res.redirect('/admin/dashboard');
  }
  if (req.session.user_type === 1) {
    return res.redirect('/agent/dashboard');
  }
  return res.redirect('/');
};

/**
 * isAdminGuest – redirects already-authenticated admins away from admin login.
 */
const isAdminGuest = (req, res, next) => {
  if (req.session && req.session.username && req.session.user_type === 'admin') {
    return res.redirect('/admin/dashboard');
  }
  return next();
};

module.exports = { isLoggedIn, isAgent, isAdmin, isGuest, isAdminGuest };
