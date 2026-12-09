const crypto = require('crypto');
const User = require('../models/User');
const Tenant = require('../models/Tenant');
const Invite = require('../models/Invite');
const { generateToken, getCookieOptions, generateTenantIdentifiers } = require('../utils/tokenUtils');
const { recordAuditLog } = require('../utils/auditLogger');
const { PLAN_CONFIG } = require('../utils/planLimits');

const buildAuthPayload = async (user, activeTenantId, activeRole) => {
  const tenantIds = user.workspaces.map((w) => w.tenantId);
  if (!tenantIds.includes(user.tenantId)) tenantIds.push(user.tenantId);

  const tenants = await Tenant.find({ tenantId: { $in: tenantIds } }).lean();
  const activeTenant = tenants.find((t) => t.tenantId === activeTenantId) || tenants[0];

  const workspaceList = tenants.map((t) => {
    const membership = user.workspaces.find((w) => w.tenantId === t.tenantId);
    return {
      tenantId: t.tenantId,
      code: t.code,
      name: t.name,
      slug: t.slug,
      plan: t.plan,
      maxUsers: t.maxUsers,
      status: t.status,
      renewalDate: t.renewalDate,
      role: membership ? membership.role : user.role,
    };
  });

  return {
    user: { id: user._id, name: user.name, email: user.email, tenantId: activeTenant.tenantId, role: activeRole },
    activeTenant,
    workspaces: workspaceList,
  };
};

exports.signup = async (req, res, next) => {
  try {
    const { name, email, password, organizationName, inviteToken } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    if (inviteToken) {
      const invite = await Invite.findOne({ token: inviteToken, status: 'Pending', expiresAt: { $gt: new Date() } });
      if (!invite) return res.status(400).json({ success: false, message: 'Invite link is invalid or has expired.' });
      if (invite.email.toLowerCase() !== email.toLowerCase().trim()) {
        return res.status(403).json({ success: false, message: 'Invite email does not match.' });
      }
      const tenant = await Tenant.findOne({ tenantId: invite.tenantId });
      if (!tenant) return res.status(404).json({ success: false, message: 'Target tenant not found.' });

      const user = await User.create({
        tenantId: tenant.tenantId,
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password,
        role: invite.role,
        workspaces: [{ tenantId: tenant.tenantId, role: invite.role }],
        lastLoginAt: new Date(),
      });
      invite.status = 'Accepted';
      await invite.save();

      const token = generateToken({ userId: user._id.toString(), tenantId: tenant.tenantId, role: invite.role });
      await recordAuditLog({ req, tenantId: tenant.tenantId, userId: user._id, userName: user.name, userEmail: user.email, action: `Joined workspace ${tenant.name} via invite (${invite.role})`, resource: 'TeamInvite', status: 'Verified' });
      const payload = await buildAuthPayload(user, tenant.tenantId, invite.role);
      res.cookie('tenantos_token', token, getCookieOptions());
      return res.status(201).json({ success: true, token, ...payload });
    }

    if (!organizationName || !organizationName.trim()) {
      return res.status(400).json({ success: false, message: 'Organization / Workspace name is required.' });
    }

    const { tenantId, code, slug } = generateTenantIdentifiers(organizationName);
    const tenant = await Tenant.create({
      tenantId,
      code,
      name: organizationName.trim(),
      slug,
      plan: 'Free',
      maxUsers: PLAN_CONFIG.Free.maxUsers,
      status: 'Isolated',
      apiKeyPreview: `tos_live_${code.toLowerCase().replace('-', '')}****4f2a`,
    });

    const user = await User.create({
      tenantId: tenant.tenantId,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'Owner',
      workspaces: [{ tenantId: tenant.tenantId, role: 'Owner' }],
      lastLoginAt: new Date(),
    });
    tenant.ownerId = user._id;
    await tenant.save();

    const token = generateToken({ userId: user._id.toString(), tenantId: tenant.tenantId, role: 'Owner' });
    await recordAuditLog({ req, tenantId: tenant.tenantId, userId: user._id, userName: user.name, userEmail: user.email, action: `Created isolated workspace "${tenant.name}" (${tenant.tenantId})`, resource: 'TenantOnboarding', status: 'Verified' });
    const payload = await buildAuthPayload(user, tenant.tenantId, 'Owner');
    res.cookie('tenantos_token', token, getCookieOptions());
    return res.status(201).json({ success: true, token, ...payload });
  } catch (error) {
    next(error);
  }
};

exports.signin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password are required.' });

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    if (!user.isActive) return res.status(403).json({ success: false, message: 'Your account has been deactivated.' });

    const activeTenantId = user.tenantId;
    const membership = user.workspaces.find((w) => w.tenantId === activeTenantId);
    const activeRole = membership ? membership.role : user.role;
    user.lastLoginAt = new Date();
    await user.save();

    const token = generateToken({ userId: user._id.toString(), tenantId: activeTenantId, role: activeRole });
    await recordAuditLog({ req, tenantId: activeTenantId, userId: user._id, userName: user.name, userEmail: user.email, action: 'Signed in to TenantOS workspace', resource: 'Authentication', status: 'Verified' });
    const payload = await buildAuthPayload(user, activeTenantId, activeRole);
    res.cookie('tenantos_token', token, getCookieOptions());
    return res.status(200).json({ success: true, token, ...payload });
  } catch (error) {
    next(error);
  }
};

exports.signout = async (req, res) => {
  if (req.user) {
    await recordAuditLog({ req, tenantId: req.user.tenantId, userId: req.user.id, userName: req.user.name, userEmail: req.user.email, action: 'Signed out and invalidated session', resource: 'Authentication', status: 'Verified' });
  }
  res.clearCookie('tenantos_token', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax' });
  res.status(200).json({ success: true, message: 'Signed out successfully.' });
};

exports.getMe = async (req, res, next) => {
  try {
    const payload = await buildAuthPayload(req.userDoc, req.tenantId, req.user.role);
    res.status(200).json({ success: true, ...payload });
  } catch (error) {
    next(error);
  }
};

exports.switchWorkspace = async (req, res, next) => {
  try {
    const { targetTenantId } = req.body;
    if (!targetTenantId) return res.status(400).json({ success: false, message: 'targetTenantId is required.' });

    const user = req.userDoc;
    const membership = user.workspaces.find((w) => w.tenantId === targetTenantId);
    if (!membership) {
      await recordAuditLog({ req, tenantId: req.tenantId, userId: user._id, userName: user.name, userEmail: user.email, action: `Unauthorized workspace switch attempt to ${targetTenantId}`, resource: 'TenantIsolation', status: 'Blocked' });
      return res.status(403).json({ success: false, message: 'Forbidden: You do not belong to the requested workspace.' });
    }

    const targetTenant = await Tenant.findOne({ tenantId: targetTenantId });
    if (!targetTenant || targetTenant.status === 'Suspended') return res.status(403).json({ success: false, message: 'Target workspace is unavailable.' });

    const newToken = generateToken({ userId: user._id.toString(), tenantId: targetTenantId, role: membership.role });
    await recordAuditLog({ req, tenantId: targetTenantId, userId: user._id, userName: user.name, userEmail: user.email, action: `Switched active workspace context to ${targetTenant.name} (${targetTenantId})`, resource: 'WorkspaceSwitcher', status: 'Verified' });
    const payload = await buildAuthPayload(user, targetTenantId, membership.role);
    res.cookie('tenantos_token', newToken, getCookieOptions());
    res.status(200).json({ success: true, token: newToken, ...payload });
  } catch (error) {
    next(error);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 8) {
      return res.status(400).json({ success: false, message: 'Provide current password and a new password (min 8 chars).' });
    }
    const user = await User.findById(req.user.id).select('+password');
    if (!(await user.comparePassword(currentPassword))) return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    user.password = newPassword;
    await user.save();
    await recordAuditLog({ req, tenantId: req.tenantId, userId: user._id, userName: user.name, userEmail: user.email, action: 'Updated account password', resource: 'Security', status: 'Verified' });
    res.status(200).json({ success: true, message: 'Password updated successfully.' });
  } catch (error) {
    next(error);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required.' });
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) return res.status(200).json({ success: true, message: 'If that email exists, a reset token has been generated.' });

    const rawToken = crypto.randomBytes(24).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    res.status(200).json({
      success: true,
      message: 'Password reset token generated.',
      ...(process.env.NODE_ENV !== 'production' ? { devResetToken: rawToken } : {}),
    });
  } catch (error) {
    next(error);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword || newPassword.length < 8) return res.status(400).json({ success: false, message: 'Valid reset token and password required.' });
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({ resetPasswordToken: hashedToken, resetPasswordExpires: { $gt: new Date() } }).select('+resetPasswordToken +resetPasswordExpires');
    if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired password reset token.' });
    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    res.status(200).json({ success: true, message: 'Password has been reset. You may now sign in.' });
  } catch (error) {
    next(error);
  }
};
