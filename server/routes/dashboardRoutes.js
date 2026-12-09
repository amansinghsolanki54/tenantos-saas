const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { verifyToken, verifyTenantContext, checkRole } = require('../middleware/authMiddleware');

router.get('/overview', verifyToken, verifyTenantContext, checkRole('Owner', 'Admin', 'Member'), dashboardController.getOverview);
module.exports = router;
