const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken, verifyTenantContext } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');

router.post('/signup', authLimiter, authController.signup);
router.post('/signin', authLimiter, authController.signin);
router.post('/forgot-password', authLimiter, authController.forgotPassword);
router.post('/reset-password', authLimiter, authController.resetPassword);
router.post('/signout', verifyToken, authController.signout);
router.get('/me', verifyToken, verifyTenantContext, authController.getMe);
router.post('/switch-workspace', verifyToken, verifyTenantContext, authController.switchWorkspace);
router.post('/change-password', verifyToken, verifyTenantContext, authController.changePassword);

module.exports = router;
