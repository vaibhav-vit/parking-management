'use strict';

const express    = require('express');
const router     = express.Router();
const agentCtrl  = require('../controllers/agentController');
const { isAgent } = require('../middleware/auth');

/**
 * Agent Routes
 * All routes protected by isAgent middleware (user_type === 1).
 *
 * PHP file → Express route mapping:
 *
 *  agent/index.php         →  GET  /agent/dashboard
 *  agent/save.php          →  POST /agent/vehicles           (register vehicle)
 *  agent/update.php        →  GET  /agent/vehicles/:token/exit
 *  agent/updatesave.php    →  POST /agent/vehicles/:token/exit
 *  agent/delete-inline.php →  GET  /agent/vehicles/:token/delete
 *  agent/record.php        →  GET  /agent/records
 *  agent/delete-update.php →  GET  /agent/records/delete?entry_date=...
 *  agent/admin.php         →  GET  /agent/make-admin
 *  agent/registration.php  →  POST /agent/make-admin
 *  agent/logout.php        →  GET  /logout  (shared with auth routes)
 */

// Dashboard (home page for agents)
router.get('/dashboard',          isAgent, agentCtrl.getDashboard);

// Vehicle registration (parking entry)
router.post('/vehicles',          isAgent, agentCtrl.postRegisterVehicle);

// Vehicle exit (update with exit date)
router.get('/vehicles/:token/exit',  isAgent, agentCtrl.getUpdateExit);
router.post('/vehicles/:token/exit', isAgent, agentCtrl.postUpdateExit);

// Delete parked vehicle
router.get('/vehicles/:token/delete', isAgent, agentCtrl.deleteVehicle);

// All completed records
router.get('/records',            isAgent, agentCtrl.getRecords);

// Delete completed record
router.get('/records/delete',     isAgent, agentCtrl.deleteRecord);

// Make parking admin
router.get('/make-admin',         isAgent, agentCtrl.getMakeAdmin);
router.post('/make-admin',        isAgent, agentCtrl.postMakeAdmin);

module.exports = router;
