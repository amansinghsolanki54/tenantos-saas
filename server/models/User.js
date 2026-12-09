const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const workspaceMembershipSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    role: { type: String, enum: ['Owner', 'Admin', 'Member'], default: 'Member' },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: [true, 'Primary tenantId is required'], index: true },
    name: { type: String, required: [true, 'Full name is required'], trim: true, maxlength: 80 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: { type: String, required: [true, 'Password is required'], minlength: 8, select: false },
    role: { type: String, enum: ['Owner', 'Admin', 'Member'], default: 'Owner' },
    workspaces: { type: [workspaceMembershipSchema], default: [] },
    isActive: { type: Boolean, default: true },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

userSchema.index({ email: 1, tenantId: 1 });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
