const Project = require('../models/Project');
const Task = require('../models/Task');
const { recordAuditLog } = require('../utils/auditLogger');

exports.getProjects = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = { tenantId: req.tenantId };
    if (status && status !== 'All') filter.status = status;
    if (search) filter.name = { $regex: search, $options: 'i' };

    const projects = await Project.find(filter).populate('ownerId', 'name email').sort({ createdAt: -1 }).lean();
    const tasks = await Task.find({ tenantId: req.tenantId }).populate('assigneeId', 'name email').sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, projects, tasks });
  } catch (error) {
    next(error);
  }
};

exports.createProject = async (req, res, next) => {
  try {
    const { name, description, status, priority, dueDate } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ success: false, message: 'Project name is required.' });
    const project = await Project.create({
      tenantId: req.tenantId,
      name: name.trim(),
      description: description || '',
      status: status || 'In Progress',
      priority: priority || 'Medium',
      dueDate: dueDate || null,
      ownerId: req.user.id,
      progress: status === 'Completed' ? 100 : 25,
    });
    await recordAuditLog({ req, tenantId: req.tenantId, userId: req.user.id, userName: req.user.name, userEmail: req.user.email, action: `Created project "${project.name}"`, resource: 'Project', status: 'Verified' });
    res.status(201).json({ success: true, project });
  } catch (error) {
    next(error);
  }
};

exports.updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
    if (project.tenantId !== req.tenantId) return res.status(403).json({ success: false, message: 'Forbidden: Cross-tenant project modification denied.' });
    ['name', 'description', 'status', 'priority', 'progress', 'dueDate'].forEach((field) => {
      if (req.body[field] !== undefined) project[field] = req.body[field];
    });
    await project.save();
    res.status(200).json({ success: true, project });
  } catch (error) {
    next(error);
  }
};

exports.deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
    if (project.tenantId !== req.tenantId) return res.status(403).json({ success: false, message: 'Forbidden: Cross-tenant project deletion denied.' });
    await Task.deleteMany({ projectId: project._id, tenantId: req.tenantId });
    await project.deleteOne();
    await recordAuditLog({ req, tenantId: req.tenantId, userId: req.user.id, userName: req.user.name, userEmail: req.user.email, action: `Deleted project "${project.name}"`, resource: 'Project', status: 'Verified' });
    res.status(200).json({ success: true, message: 'Project deleted.' });
  } catch (error) {
    next(error);
  }
};

exports.createTask = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ success: false, message: 'Parent project not found.' });
    if (project.tenantId !== req.tenantId) return res.status(403).json({ success: false, message: 'Forbidden: Cannot add tasks to another tenant project.' });
    const { title, description, status, priority, dueDate } = req.body;
    if (!title || !title.trim()) return res.status(400).json({ success: false, message: 'Task title is required.' });
    const task = await Task.create({ tenantId: req.tenantId, projectId: project._id, title: title.trim(), description: description || '', status: status || 'Todo', priority: priority || 'Medium', dueDate: dueDate || null, createdBy: req.user.id, assigneeId: req.user.id });
    res.status(201).json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

exports.updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    if (task.tenantId !== req.tenantId) return res.status(403).json({ success: false, message: 'Forbidden: Cross-tenant task modification denied.' });
    if (req.user.role === 'Member' && task.createdBy.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'Members can only edit tasks they created.' });
    ['title', 'description', 'status', 'priority', 'dueDate'].forEach((field) => {
      if (req.body[field] !== undefined) task[field] = req.body[field];
    });
    await task.save();
    res.status(200).json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    if (task.tenantId !== req.tenantId) return res.status(403).json({ success: false, message: 'Forbidden: Cross-tenant task deletion denied.' });
    if (req.user.role === 'Member' && task.createdBy.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'Members can only delete tasks they created.' });
    await task.deleteOne();
    res.status(200).json({ success: true, message: 'Task deleted.' });
  } catch (error) {
    next(error);
  }
};
