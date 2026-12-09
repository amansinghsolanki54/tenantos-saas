require('dotenv').config({ path: '../.env' });
require('dotenv').config();
const mongoose = require('mongoose');
const Tenant = require('../models/Tenant');
const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Invite = require('../models/Invite');
const AuditLog = require('../models/AuditLog');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Promise.all([Tenant.deleteMany({}), User.deleteMany({}), Project.deleteMany({}), Task.deleteMany({}), Invite.deleteMany({}), AuditLog.deleteMany({})]);

    const acmeTenant = await Tenant.create({ tenantId: 'tenant_acme_902', code: 'ACME-902', name: 'Acme Corp', slug: 'acme-corp', plan: 'Enterprise', maxUsers: 50, status: 'Isolated', renewalDate: new Date('2027-01-05T00:00:00.000Z'), apiRequestsMonthly: 245800, isolationSla: '99.98%', apiKeyPreview: 'tos_live_acme902****88a1' });
    const acmeLabsTenant = await Tenant.create({ tenantId: 'tenant_acmelabs_101', code: 'LABS-101', name: 'Acme R&D Labs', slug: 'acme-labs', plan: 'Pro', maxUsers: 25, status: 'Isolated', renewalDate: new Date('2027-01-05T00:00:00.000Z'), apiRequestsMonthly: 64200, isolationSla: '99.99%', apiKeyPreview: 'tos_live_labs101****41c9' });
    const deltaTenant = await Tenant.create({ tenantId: 'tenant_delta_404', code: 'DELTA-404', name: 'Delta Tech', slug: 'delta-tech', plan: 'Pro', maxUsers: 25, status: 'Isolated', renewalDate: new Date('2027-02-15T00:00:00.000Z'), apiRequestsMonthly: 89400, isolationSla: '99.95%', apiKeyPreview: 'tos_live_delta404****72b4' });

    const aman = await User.create({ tenantId: acmeTenant.tenantId, name: 'Aman Singh', email: 'aman@acmecorp.io', password: 'Password@123', role: 'Owner', workspaces: [{ tenantId: acmeTenant.tenantId, role: 'Owner' }, { tenantId: acmeLabsTenant.tenantId, role: 'Admin' }], lastLoginAt: new Date() });
    const neha = await User.create({ tenantId: acmeTenant.tenantId, name: 'Neha Patel', email: 'neha@acmecorp.io', password: 'Password@123', role: 'Admin', workspaces: [{ tenantId: acmeTenant.tenantId, role: 'Admin' }], lastLoginAt: new Date() });
    const rohan = await User.create({ tenantId: acmeTenant.tenantId, name: 'Rohan Mehta', email: 'rohan@acmecorp.io', password: 'Password@123', role: 'Member', workspaces: [{ tenantId: acmeTenant.tenantId, role: 'Member' }], lastLoginAt: new Date() });
    const priya = await User.create({ tenantId: deltaTenant.tenantId, name: 'Priya Sharma', email: 'priya@deltatech.io', password: 'Password@123', role: 'Owner', workspaces: [{ tenantId: deltaTenant.tenantId, role: 'Owner' }], lastLoginAt: new Date() });

    acmeTenant.ownerId = aman._id;
    acmeLabsTenant.ownerId = aman._id;
    deltaTenant.ownerId = priya._id;
    await Promise.all([acmeTenant.save(), acmeLabsTenant.save(), deltaTenant.save()]);

    const acmeProject1 = await Project.create({ tenantId: acmeTenant.tenantId, name: 'Zero-Trust Auth Gateway', description: 'JWT + tenantId middleware validation across microservice edges.', status: 'In Progress', priority: 'High', progress: 78, ownerId: aman._id, dueDate: new Date('2026-12-28') });
    const acmeProject2 = await Project.create({ tenantId: acmeTenant.tenantId, name: 'Enterprise Billing Engine', description: 'Automated seat metering and plan enforcement.', status: 'Completed', priority: 'High', progress: 100, ownerId: neha._id, dueDate: new Date('2026-12-01') });
    const labsProject = await Project.create({ tenantId: acmeLabsTenant.tenantId, name: 'AI Tenant Telemetry', description: 'Cross-region latency tracking for isolated tenant pools.', status: 'In Progress', priority: 'Medium', progress: 45, ownerId: aman._id });
    const deltaProject = await Project.create({ tenantId: deltaTenant.tenantId, name: 'Delta Confidential Ledger', description: 'Strictly isolated financial pipeline for Delta Tech only.', status: 'In Progress', priority: 'High', progress: 60, ownerId: priya._id });

    await Task.insertMany([
      { tenantId: acmeTenant.tenantId, projectId: acmeProject1._id, title: 'Verify x-tenant-id header against JWT claims', status: 'Done', priority: 'High', createdBy: aman._id, assigneeId: aman._id },
      { tenantId: acmeTenant.tenantId, projectId: acmeProject1._id, title: 'Configure rate-limiting on /api/auth endpoints', status: 'In Progress', priority: 'High', createdBy: neha._id, assigneeId: rohan._id },
      { tenantId: acmeTenant.tenantId, projectId: acmeProject2._id, title: 'Enforce 5-user limit on Free Tier workspaces', status: 'Done', priority: 'Medium', createdBy: aman._id, assigneeId: neha._id },
      { tenantId: acmeLabsTenant.tenantId, projectId: labsProject._id, title: 'Benchmark MongoDB compound tenantId indexes', status: 'Todo', priority: 'Medium', createdBy: aman._id, assigneeId: aman._id },
      { tenantId: deltaTenant.tenantId, projectId: deltaProject._id, title: 'Delta-only SOC2 compliance audit', status: 'In Progress', priority: 'High', createdBy: priya._id, assigneeId: priya._id },
    ]);

    await Invite.insertMany([
      { tenantId: acmeTenant.tenantId, email: 'devops@acmecorp.io', role: 'Admin', token: 'seed_invite_acme_1', invitedBy: aman._id, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
      { tenantId: acmeTenant.tenantId, email: 'qa.lead@acmecorp.io', role: 'Member', token: 'seed_invite_acme_2', invitedBy: neha._id, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
    ]);

    await AuditLog.insertMany([
      { tenantId: acmeTenant.tenantId, userId: aman._id, userName: aman.name, userEmail: aman.email, action: 'Verified multi-tenant schema isolation policy', resource: 'TenantIsolation', status: 'Verified', ipAddress: '103.21.144.82' },
      { tenantId: acmeTenant.tenantId, userId: neha._id, userName: neha.name, userEmail: neha.email, action: 'Invited devops@acmecorp.io as Admin', resource: 'TeamInvite', status: 'Verified', ipAddress: '103.21.144.91' },
      { tenantId: acmeTenant.tenantId, userId: rohan._id, userName: rohan.name, userEmail: rohan.email, action: 'Updated task status in Zero-Trust Auth Gateway', resource: 'Task', status: 'Verified', ipAddress: '49.36.120.18' },
      { tenantId: deltaTenant.tenantId, userId: priya._id, userName: priya.name, userEmail: priya.email, action: 'Initialized Delta Tech isolated workspace', resource: 'TenantOnboarding', status: 'Verified', ipAddress: '182.73.44.10' },
    ]);

    console.log('Seed completed successfully! Demo: aman@acmecorp.io / Password@123');
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error);
    process.exit(1);
  }
};

seedData();
