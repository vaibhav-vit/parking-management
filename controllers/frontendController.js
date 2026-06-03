'use strict';

/**
 * Frontend Controller
 * Replaces: index.php, article.php, terms.php, privacy.php, forget-password.php
 *
 * These pages are mostly static marketing/landing pages from the original PHP project.
 * We simply render the EJS templates. Session data is passed for the nav dropdown.
 */

// GET  /  →  landing page
exports.getIndex = (req, res) => {
  res.render('frontend/index', {
    title:    'Parking Point',
    user:     req.session.username || null,
    userType: req.session.user_type,
  });
};

// GET  /article  →  article details page
exports.getArticle = (req, res) => {
  res.render('frontend/article', {
    title: 'Article Details - Parking Point',
    user:  req.session.username || null,
  });
};

// GET  /terms  →  terms and conditions
exports.getTerms = (req, res) => {
  res.render('frontend/terms', {
    title: 'Terms & Conditions - Parking Point',
    user:  req.session.username || null,
  });
};

// GET  /privacy  →  privacy policy
exports.getPrivacy = (req, res) => {
  res.render('frontend/privacy', {
    title: 'Privacy Policy - Parking Point',
    user:  req.session.username || null,
  });
};

// GET  /forgot-password  →  placeholder page
exports.getForgotPassword = (req, res) => {
  res.render('frontend/forgot-password', {
    title:   'Forgot Password - Parking Point',
    user:    req.session.username || null,
    error:   req.flash('error'),
    success: req.flash('success'),
  });
};
