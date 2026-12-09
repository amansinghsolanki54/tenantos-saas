const express = require('express');
const router = express.Router();
const teamController = require('../controllers/teamController');
const { verifyToken, verifyTenantContext, checkRole } = require('../middleware/authMiddleware');

router.get('/', verifyToken, verifyTenantContext, checkRole('Owner', 'Admin', 'Member'), teamController.getTeam);
router.post('/invite', verifyToken, verifyTenantContext, checkRole('Owner', 'Admin'), teamController.inviteMember);
router.patch('/:userId/role', verifyToken, verifyTenantContext, checkRole('Owner', 'Admin'), teamController.updateMemberRole);
router.patch('/:userId/status', verifyToken, verifyTenantContext, checkRole('Owner', 'Admin'), teamController.toggleMemberStatus);
router.delete('/invite/:inviteId', verifyToken, verifyTenantContext, checkRole('Owner', 'Admin'), teamController.revokeInvite);
module.exports = router;
