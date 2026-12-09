const PLAN_CONFIG = {
  Free: {
    name: 'Free',
    maxUsers: 5,
    maxProjects: 10,
    priceMonthly: 0,
    features: ['Up to 5 team members', 'Shared-schema tenant isolation', '7-day audit log retention'],
  },
  Pro: {
    name: 'Pro',
    maxUsers: 25,
    maxProjects: 100,
    priceMonthly: 49,
    features: ['Up to 25 team members', 'Advanced RBAC & Invites', '90-day audit log retention', 'Priority API SLA'],
  },
  Enterprise: {
    name: 'Enterprise',
    maxUsers: 50,
    maxProjects: 1000,
    priceMonthly: 199,
    features: ['50+ team members', '99.98% Isolation SLA', 'Unlimited audit retention', 'Custom API keys & SSO ready'],
  },
};

module.exports = { PLAN_CONFIG };
