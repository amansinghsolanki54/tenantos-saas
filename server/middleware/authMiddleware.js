const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Tenant = require('../models/Tenant');
const { recordAuditLog } = require('../utils/auditLogger');

const verifyToken = async (req, res, next) => {
  try {
    let token = req.cookies?.tenantos_token;
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required. Please sign in.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Account is inactive or no longer exists.' });
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      tenantId: decoded.tenantId,
      role: decoded.role,
      workspaces: user.workspaces || [],
    };
    req.userDoc = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired authentication token.' });
  }
};

const verifyTenantContext = async (req, res, next) => {
  try {
    const tokenTenantId = req.user?.tenantId;
    if (!tokenTenantId) {
      return res.status(403).json({ success: false, message: 'Forbidden: Missing tenant context in session token.' });
    }

    const requestedTenantId = req.headers['x-tenant-id'] || req.params.tenantId || req.body?.tenantId;
    if (requestedTenantId && requestedTenantId !== tokenTenantId) {
      await recordAuditLog({
        req,
        tenantId: tokenTenantId,
        userId: req.user.id,
        userName: req.user.name,
        userEmail: req.user.email,
        action: `Blocked cross-tenant access attempt targeting ${requestedTenantId}`,
        resource: 'TenantIsolation',
        status: 'Blocked',
      });
      return res.status(403).json({ success: false, message: 'Forbidden: Cross-tenant access denied (tenantId mismatch).' });
    }

    const membership = req.user.workspaces.find((w) => w.tenantId === tokenTenantId);
    if (!membership && req.userDoc.tenantId !== tokenTenantId) {
      return res.status(403).json({ success: false, message: 'Forbidden: User does not belong to this tenant workspace.' });
    }

    const tenant = await Tenant.findOne({ tenantId: tokenTenantId });
    if (!tenant || tenant.status === 'Suspended') {
      return res.status(403).json({ success: false, message: 'Forbidden: Tenant workspace is suspended or unavailable.' });
    }

    req.tenantId = tokenTenantId;
    req.tenant = tenant;
    req.user.role = membership ? membership.role : req.user.role;
    next();
  } catch (error) {
    next(error);
  }
};

const checkRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Requires one of [${allowedRoles.join(', ')}] role permissions.`,
      });
    }
    next();
  };
};

module.exports = { verifyToken, verifyTenantContext, checkRole };
