const AuditLog = require('../models/AuditLog');

const extractClientIp = (req) => {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.ip || req.connection?.remoteAddress || '127.0.0.1';
};

const recordAuditLog = async ({
  req,
  tenantId,
  userId = null,
  userName = 'System',
  userEmail = 'system@tenantos.io',
  action,
  resource = 'Workspace',
  status = 'Verified',
  metadata = {},
}) => {
  try {
    if (!tenantId) return;
    await AuditLog.create({
      tenantId,
      userId,
      userName,
      userEmail,
      action,
      resource,
      status,
      ipAddress: req ? extractClientIp(req) : '127.0.0.1',
      userAgent: req?.headers?.['user-agent']?.slice(0, 200) || 'API Client',
      metadata,
    });
  } catch (err) {
    console.error('AuditLog write failed:', err.message);
  }
};

module.exports = { recordAuditLog, extractClientIp };
