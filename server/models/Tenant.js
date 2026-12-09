const mongoose = require('mongoose');

const tenantSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, unique: true, index: true, trim: true },
    code: { type: String, required: true, uppercase: true, trim: true },
    name: { type: String, required: [true, 'Organization name is required'], trim: true, maxlength: 100 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    plan: { type: String, enum: ['Free', 'Pro', 'Enterprise'], default: 'Free' },
    maxUsers: { type: Number, default: 5 },
    status: { type: String, enum: ['Isolated', 'Active', 'Suspended'], default: 'Isolated' },
    renewalDate: { type: Date, default: () => new Date('2027-01-05T00:00:00.000Z') },
    apiRequestsMonthly: { type: Number, default: 1240 },
    isolationSla: { type: String, default: '99.98%' },
    apiKeyPreview: { type: String, default: 'tos_live_902x****88a1' },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Tenant', tenantSchema);
