const crypto = require('crypto');
const Tenant = require('../models/Tenant');
const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Invite = require('../models/Invite');
const AuditLog = require('../models/AuditLog');
const { generateTenantIdentifiers, generateToken, getCookieOptions } = require('../utils/tokenUtils');
const { PLAN_CONFIG } = require('../utils/planLimits');
const { recordAuditLog } = require('../utils/auditLogger');

exports.getMyWorkspaces = async (req, res, next) => {
  try {
    const allowedIds = Array.from(new Set([req.tenantId, ...req.user.workspaces.map((w) => w.tenantId)]));
    const tenants = await Tenant.find({ tenantId: { $in: allowedIds } }).lean();
    const enriched = await Promise.all(
      tenants.map(async (t) => {
        const membership = req.user.workspaces.find((w) => w.tenantId === t.tenantId);
        const [membersCount, projectsCount] = await Promise.all([
          User.countDocuments({ $or: [{ tenantId: t.tenantId }, { 'workspaces.tenantId': t.tenantId }], isActive: true }),
          Project.countDocuments({ tenantId: t.tenantId }),
        ]);
        return { ...t, role: membership ? membership.role : req.user.role, membersCount, projectsCount };
      })
    );
    res.status(200).json({ success: true, workspaces: enriched });
  } catch (error) {
    next(error);
  }
};

exports.createWorkspace = async (req, res, next) => {
  try {
    const { name, plan = 'Free' } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ success: false, message: 'Workspace name is required.' });
    const validPlan = PLAN_CONFIG[plan] ? plan : 'Free';
    const { tenantId, code, slug } = generateTenantIdentifiers(name);
    const newTenant = await Tenant.create({
      tenantId, code, name: name.trim(), slug, plan: validPlan, maxUsers: PLAN_CONFIG[validPlan].maxUsers, status: 'Isolated',
      apiKeyPreview: `tos_live_${code.toLowerCase().replace('-', '')}****${crypto.randomBytes(2).toString('hex')}`,
      ownerId: req.user.id,
    });
    const user = req.userDoc;
    user.workspaces.push({ tenantId: newTenant.tenantId, role: 'Owner' });
    await user.save();
    await recordAuditLog({ req, tenantId: newTenant.tenantId, userId: user._id, userName: user.name, userEmail: user.email, action: `Provisioned new isolated workspace "${newTenant.name}" (${newTenant.tenantId})`, resource: 'Tenant', status: 'Verified' });
    res.status(201).json({ success: true, workspace: newTenant });
  } catch (error) {
    next(error);
  }
};

exports.updatePlan = async (req, res, next) => {
  try {
    const { plan } = req.body;
    if (!PLAN_CONFIG[plan]) return res.status(400).json({ success: false, message: 'Invalid subscription plan selected.' });
    const updated = await Tenant.findOneAndUpdate({ tenantId: req.tenantId }, { plan, maxUsers: PLAN_CONFIG[plan].maxUsers, renewalDate: new Date('2027-01-05T00:00:00.000Z') }, { new: true });
    await recordAuditLog({ req, tenantId: req.tenantId, userId: req.user.id, userName: req.user.name, userEmail: req.user.email, action: `Upgraded subscription plan to ${plan} Tier`, resource: 'Billing', status: 'Verified' });
    res.status(200).json({ success: true, tenant: updated });
  } catch (error) {
    next(error);
  }
};

exports.rotateApiKey = async (req, res, next) => {
  try {
    const rawKey = `tos_live_${req.tenant.code.toLowerCase().replace('-', '')}_${crypto.randomBytes(12).toString('hex')}`;
    const preview = `${rawKey.slice(0, 14)}****${rawKey.slice(-4)}`;
    req.tenant.apiKeyPreview = preview;
    await req.tenant.save();
    await recordAuditLog({ req, tenantId: req.tenantId, userId: req.user.id, userName: req.user.name, userEmail: req.user.email, action: 'Rotated tenant-scoped API key', resource: 'Security', status: 'Verified' });
    res.status(200).json({ success: true, apiKey: rawKey, apiKeyPreview: preview });
  } catch (error) {
    next(error);
  }
};

exports.deleteCurrentWorkspace = async (req, res, next) => {
  try {
    const targetTenantId = req.tenantId;
    const otherMembership = req.userDoc.workspaces.find((w) => w.tenantId !== targetTenantId);
    if (!otherMembership) return res.status(400).json({ success: false, message: 'Cannot delete your only remaining workspace.' });

    await Promise.all([
      Project.deleteMany({ tenantId: targetTenantId }),
      Task.deleteMany({ tenantId: targetTenantId }),
      Invite.deleteMany({ tenantId: targetTenantId }),
      AuditLog.deleteMany({ tenantId: targetTenantId }),
      Tenant.deleteOne({ tenantId: targetTenantId }),
      User.updateMany({ 'workspaces.tenantId': targetTenantId }, { $pull: { workspaces: { tenantId: targetTenantId } } }),
    ]);

    const user = await User.findById(req.user.id);
    if (user.tenantId === targetTenantId) {
      user.tenantId = otherMembership.tenantId;
      user.role = otherMembership.role;
      await user.save();
    }
    const nextToken = generateToken({ userId: user._id.toString(), tenantId: otherMembership.tenantId, role: otherMembership.role });
    res.cookie('tenantos_token', nextToken, getCookieOptions());
    res.status(200).json({ success: true, message: 'Workspace permanently deleted.', fallbackTenantId: otherMembership.tenantId, token: nextToken });
  } catch (error) {
    next(error);
  }
};
