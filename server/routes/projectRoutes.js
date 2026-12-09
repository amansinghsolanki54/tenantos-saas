const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { verifyToken, verifyTenantContext, checkRole } = require('../middleware/authMiddleware');

router.get('/', verifyToken, verifyTenantContext, checkRole('Owner', 'Admin', 'Member'), projectController.getProjects);
router.post('/', verifyToken, verifyTenantContext, checkRole('Owner', 'Admin', 'Member'), projectController.createProject);
router.patch('/:id', verifyToken, verifyTenantContext, checkRole('Owner', 'Admin'), projectController.updateProject);
router.delete('/:id', verifyToken, verifyTenantContext, checkRole('Owner', 'Admin'), projectController.deleteProject);
router.post('/:projectId/tasks', verifyToken, verifyTenantContext, checkRole('Owner', 'Admin', 'Member'), projectController.createTask);
router.patch('/tasks/:taskId', verifyToken, verifyTenantContext, checkRole('Owner', 'Admin', 'Member'), projectController.updateTask);
router.delete('/tasks/:taskId', verifyToken, verifyTenantContext, checkRole('Owner', 'Admin', 'Member'), projectController.deleteTask);
module.exports = router;
