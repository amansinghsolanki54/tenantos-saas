# TenantOS: Multi-Tenant B2B SaaS Architecture

Production-ready multi-tenant B2B SaaS platform built with Node.js, Express.js, MongoDB (Mongoose), React (Vite), Tailwind CSS, Recharts, and JWT Authentication.

## Core Multi-Tenant Isolation
- Shared Database, Shared Schema: Every business collection (Tenant, User, Project, Task, Invite, AuditLog) enforces a mandatory indexed tenantId field.
- Middleware Pipeline: verifyToken -> verifyTenantContext -> checkRole
- Cross-Tenant Protection: Any tenantId mismatch in headers, params, or resource IDs immediately returns 403 Forbidden and logs a Blocked audit event.
- Scoped Workspace Switcher: Switching authorized workspaces re-issues a tenant-scoped JWT bound to the target tenantId and role.

## API Endpoints Overview
- POST /api/auth/signup - Onboard new organization + Owner or accept team invite
- POST /api/auth/signin - Authenticate user and issue tenant-scoped JWT
- POST /api/auth/switch-workspace - Re-issue JWT for another authorized tenant
- GET  /api/dashboard/overview - Tenant KPIs, analytics series, audit logs, workspace overview
- GET/POST /api/tenants/workspaces - List or create isolated tenant workspaces
- PATCH /api/tenants/plan - Upgrade subscription tier (Free, Pro, Enterprise)
- GET/POST /api/team - View members, invite teammates (plan limit enforced), update RBAC roles
- GET/POST/PATCH/DELETE /api/projects - Tenant-isolated Projects and Tasks CRUD
- GET /api/audit - Filterable security and activity audit logs

## Demo Accounts (Seeded)
- Acme Corp (Owner): aman@acmecorp.io / Password@123
- Acme Corp (Admin): neha@acmecorp.io / Password@123
- Delta Tech (Owner): priya@deltatech.io / Password@123

## Local Setup

1. Backend:
    cd server && npm install && npm run seed && npm run dev

2. Frontend:
    cd client && npm install && npm run dev
