const mongoose = require('mongoose');

const inviteSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: [true, 'tenantId is mandatory'], index: true },
    email: { type: String, required: [true, 'Invite email is required'], lowercase: true, trim: true },
    role: { type: String, enum: ['Admin', 'Member'], default: 'Member' },
    token: { type: String, required: true, unique: true, index: true },
    status: { type: String, enum: ['Pending', 'Accepted', 'Revoked'], default: 'Pending' },
    invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

inviteSchema.index({ tenantId: 1, email: 1 });

module.exports = mongoose.model('Invite', inviteSchema);
