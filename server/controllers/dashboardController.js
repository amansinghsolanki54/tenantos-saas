const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Invite = require('../models/Invite');
const AuditLog = require('../models/AuditLog');
const Tenant = require('../models/Tenant');

exports.getOverview = async (req, res, next) => {
  try {
    const tenantId = req.tenantId;
    const [activeUsersCount, pendingInvitesCount, projects, tasks, recentLogs, userWorkspaces] = await Promise.all([
      User.countDocuments({ $or: [{ tenantId }, { 'workspaces.tenantId': tenantId }], isActive: true }),
      Invite.countDocuments({ tenantId, status: 'Pending' }),
      Project.find({ tenantId }).sort({ createdAt: -1 }).lean(),
      Task.find({ tenantId }).lean(),
      AuditLog.find({ tenantId }).sort({ createdAt: -1 }).limit(8).lean(),
      Tenant.find({ tenantId: { $in: Array.from(new Set([req.tenantId, ...req.user.workspaces.map((w) => w.tenantId)])) } }).lean(),
    ]);

    const completedTasks = tasks.filter((t) => t.status === 'Done').length;
    const completedProjects = projects.filter((p) => p.status === 'Completed').length;

    const workspaceOverview = await Promise.all(
      userWorkspaces.map(async (ws) => {
        const [wsMembers, wsProjects] = await Promise.all([
          User.countDocuments({ $or: [{ tenantId: ws.tenantId }, { 'workspaces.tenantId': ws.tenantId }], isActive: true }),
          Project.countDocuments({ tenantId: ws.tenantId }),
        ]);
        return {
          tenantId: ws.tenantId,
          code: ws.code,
          name: ws.name,
          plan: ws.plan,
          status: ws.status,
          membersCount: wsMembers,
          maxUsers: ws.maxUsers,
          projectsCount: wsProjects,
          isolationSla: ws.isolationSla,
        };
      })
    );

    const analyticsSeries = [
      { month: 'Jul', completedTasks: 18, activeProjects: 6, apiCallsK: 142 },
      { month: 'Aug', completedTasks: 29, activeProjects: 8, apiCallsK: 168 },
      { month: 'Sep', completedTasks: 41, activeProjects: 10, apiCallsK: 189 },
      { month: 'Oct', completedTasks: 56, activeProjects: 12, apiCallsK: 210 },
      { month: 'Nov', completedTasks: 72, activeProjects: 14, apiCallsK: 229 },
      { month: 'Dec', completedTasks: Math.max(completedTasks, 84), activeProjects: Math.max(projects.length, 16), apiCallsK: Math.round((req.tenant.apiRequestsMonthly || 245800) / 1000) },
    ];

    res.status(200).json({
      success: true,
      tenant: req.tenant,
      kpis: {
        activeMembers: activeUsersCount,
        pendingInvites: pendingInvitesCount,
        maxUsers: req.tenant.maxUsers,
        totalProjects: projects.length,
        completedProjects,
        totalTasks: tasks.length,
        completedTasks,
        apiRequestsMonthly: req.tenant.apiRequestsMonthly || 245800,
        isolationSla: req.tenant.isolationSla || '99.98%',
        plan: req.tenant.plan,
        renewalDate: req.tenant.renewalDate,
      },
      analyticsSeries,
      recentAuditLogs: recentLogs,
      workspaceOverview,
    });
  } catch (error) {
    next(error);
  }
};
