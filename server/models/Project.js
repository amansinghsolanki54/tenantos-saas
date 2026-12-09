const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: [true, 'tenantId is mandatory'], index: true },
    name: { type: String, required: [true, 'Project name is required'], trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    status: { type: String, enum: ['Planning', 'In Progress', 'Completed', 'On Hold'], default: 'In Progress' },
    priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    dueDate: { type: Date },
  },
  { timestamps: true }
);

projectSchema.index({ tenantId: 1, createdAt: -1 });

module.exports = mongoose.model('Project', projectSchema);
