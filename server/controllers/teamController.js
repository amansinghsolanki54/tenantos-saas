const crypto = require('crypto');
const User = require('../models/User');
const Invite = require('../models/Invite');
const { recordAuditLog } = require('../utils/auditLogger');

exports.getTeam = async (req, res, next) => {
  try {
    const tenantId = req.tenantId;
    const [members, invites] = await Promise.all([
      User.find({ $or: [{ tenantId }, { 'workspaces.tenantId': tenantId }] }).select('-password').lean(),
      Invite.find({ tenantId, status: 'Pending' }).sort({ createdAt: -1 }).lean(),
    ]);
    const formattedMembers = members.map((m) => {
      const ws = m.workspaces?.find((w) => w.tenantId === tenantId);
      return { _id: m._id, name: m.name, email: m.email, role: ws ? ws.role : m.role, isActive: m.isActive, lastLoginAt: m.lastLoginAt, createdAt: m.createdAt };
    });
    res.status(200).json({ success: true, members: formattedMembers, invites, limits: { currentCount: formattedMembers.filter((m) => m.isActive).length, maxUsers: req.tenant.maxUsers, plan: req.tenant.plan } });
  } catch (error) {
    next(error);
  }
};

exports.inviteMember = async (req, res, next) => {
  try {
    const { email, role = 'Member' } = req.body;
    const tenantId = req.tenantId;
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ success: false, message: 'Valid email is required.' });
    if (!['Admin', 'Member'].includes(role)) return res.status(400).json({ success: false, message: 'Role must be Admin or Member.' });

    const activeCount = await User.countDocuments({ $or: [{ tenantId }, { 'workspaces.tenantId': tenantId }], isActive: true });
    const pendingCount = await Invite.countDocuments({ tenantId, status: 'Pending' });
    if (activeCount + pendingCount >= req.tenant.maxUsers) {
      return res.status(402).json({ success: false, code: 'PLAN_LIMIT_REACHED', message: `Your ${req.tenant.plan} plan limit (${req.tenant.maxUsers} members) has been reached. Upgrade to invite more members.` });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingMember = await User.findOne({ email: normalizedEmail, $or: [{ tenantId }, { 'workspaces.tenantId': tenantId }] });
    if (existingMember) return res.status(409).json({ success: false, message: 'User is already a member of this workspace.' });

    const existingGlobalUser = await User.findOne({ email: normalizedEmail });
    if (existingGlobalUser) {
      existingGlobalUser.workspaces.push({ tenantId, role });
      await existingGlobalUser.save();
      await recordAuditLog({ req, tenantId, userId: req.user.id, userName: req.user.name, userEmail: req.user.email, action: `Added existing user ${normalizedEmail} as ${role}`, resource: 'TeamManagement', status: 'Verified' });
      return res.status(201).json({ success: true, directAdded: true, message: `${normalizedEmail} added directly to workspace as ${role}.` });
    }

    const token = crypto.randomBytes(20).toString('hex');
    const invite = await Invite.create({ tenantId, email: normalizedEmail, role, token, invitedBy: req.user.id, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) });
    await recordAuditLog({ req, tenantId, userId: req.user.id, userName: req.user.name, userEmail: req.user.email, action: `Invited ${normalizedEmail} as ${role}`, resource: 'TeamInvite', status: 'Verified' });
    res.status(201).json({ success: true, invite, inviteLink: `/auth?mode=signup&invite=${token}` });
  } catch (error) {
    next(error);
  }
};

exports.updateMemberRole = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;
    const tenantId = req.tenantId;
    if (!['Owner', 'Admin', 'Member'].includes(role)) return res.status(400).json({ success: false, message: 'Invalid role.' });
    const targetUser = await User.findById(userId);
    if (!targetUser) return res.status(404).json({ success: false, message: 'Team member not found.' });
    const belongsToTenant = targetUser.tenantId === tenantId || targetUser.workspaces.some((w) => w.tenantId === tenantId);
    if (!belongsToTenant) return res.status(403).json({ success: false, message: 'Forbidden: Target user does not belong to your tenant.' });
    if (role === 'Owner' && req.user.role !== 'Owner') return res.status(403).json({ success: false, message: 'Only an Owner can assign the Owner role.' });

    if (targetUser.tenantId === tenantId) targetUser.role = role;
    const idx = targetUser.workspaces.findIndex((w) => w.tenantId === tenantId);
    if (idx !== -1) targetUser.workspaces[idx].role = role;
    await targetUser.save();
    await recordAuditLog({ req, tenantId, userId: req.user.id, userName: req.user.name, userEmail: req.user.email, action: `Updated role for ${targetUser.email} to ${role}`, resource: 'RBAC', status: 'Verified' });
    res.status(200).json({ success: true, message: 'Role updated successfully.' });
  } catch (error) {
    next(error);
  }
};

exports.toggleMemberStatus = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const tenantId = req.tenantId;
    if (userId === req.user.id) return res.status(400).json({ success: false, message: 'Cannot deactivate yourself.' });
    const targetUser = await User.findById(userId);
    if (!targetUser) return res.status(404).json({ success: false, message: 'Member not found.' });
    const belongsToTenant = targetUser.tenantId === tenantId || targetUser.workspaces.some((w) => w.tenantId === tenantId);
    if (!belongsToTenant) return res.status(403).json({ success: false, message: 'Forbidden: Cross-tenant member modification denied.' });
    targetUser.isActive = !targetUser.isActive;
    await targetUser.save();
    await recordAuditLog({ req, tenantId, userId: req.user.id, userName: req.user.name, userEmail: req.user.email, action: `${targetUser.isActive ? 'Reactivated' : 'Deactivated'} user ${targetUser.email}`, resource: 'TeamManagement', status: 'Verified' });
    res.status(200).json({ success: true, isActive: targetUser.isActive });
  } catch (error) {
    next(error);
  }
};

exports.revokeInvite = async (req, res, next) => {
  try {
    const invite = await Invite.findById(req.params.inviteId);
    if (!invite) return res.status(404).json({ success: false, message: 'Invite not found.' });
    if (invite.tenantId !== req.tenantId) return res.status(403).json({ success: false, message: 'Forbidden: Cross-tenant invite access denied.' });
    invite.status = 'Revoked';
    await invite.save();
    res.status(200).json({ success: true, message: 'Invite revoked.' });
  } catch (error) {
    next(error);
  }
};
