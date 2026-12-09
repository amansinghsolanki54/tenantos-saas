const express = require('express');
const router = express.Router();
const tenantController = require('../controllers/tenantController');
const { verifyToken, verifyTenantContext, checkRole } = require('../middleware/authMiddleware');

router.get('/workspaces', verifyToken, verifyTenantContext, checkRole('Owner', 'Admin', 'Member'), tenantController.getMyWorkspaces);
router.post('/workspaces', verifyToken, verifyTenantContext, checkRole('Owner', 'Admin', 'Member'), tenantController.createWorkspace);
router.patch('/plan', verifyToken, verifyTenantContext, checkRole('Owner'), tenantController.updatePlan);
router.post('/rotate-api-key', verifyToken, verifyTenantContext, checkRole('Owner', 'Admin'), tenantController.rotateApiKey);
router.delete('/current', verifyToken, verifyTenantContext, checkRole('Owner'), tenantController.deleteCurrentWorkspace);
module.exports = router;
