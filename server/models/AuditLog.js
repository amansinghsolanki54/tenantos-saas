const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: [true, 'tenantId is mandatory'], index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    userName: { type: String, default: 'System' },
    userEmail: { type: String, default: 'system@tenantos.io' },
    action: { type: String, required: true },
    resource: { type: String, default: 'Workspace' },
    status: { type: String, enum: ['Verified', 'Blocked', 'Warning'], default: 'Verified' },
    ipAddress: { type: String, default: '127.0.0.1' },
    userAgent: { type: String, default: 'Unknown' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

auditLogSchema.index({ tenantId: 1, createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
