const express = require('express');
const router = express.Router();
const auditController = require('../controllers/auditController');
const { verifyToken, verifyTenantContext, checkRole } = require('../middleware/authMiddleware');

router.get('/', verifyToken, verifyTenantContext, checkRole('Owner', 'Admin', 'Member'), auditController.getAuditLogs);
module.exports = router;
