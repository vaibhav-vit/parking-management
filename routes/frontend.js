'use strict';

const express      = require('express');
const router       = express.Router();
const frontendCtrl = require('../controllers/frontendController');

/**
 * Frontend / Public Routes
 * PHP file → Express route mapping:
 *
 *  index.php           →  GET /
 *  article.php         →  GET /article
 *  terms.php           →  GET /terms
 *  privacy.php         →  GET /privacy
 *  forget-password.php →  GET /forgot-password
 */

router.get('/',                 frontendCtrl.getIndex);
router.get('/article',          frontendCtrl.getArticle);
router.get('/terms',            frontendCtrl.getTerms);
router.get('/privacy',          frontendCtrl.getPrivacy);
router.get('/forgot-password',  frontendCtrl.getForgotPassword);

module.exports = router;
