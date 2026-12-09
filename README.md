# TenantOS: Multi-Tenant B2B SaaS Architecture

Full-stack multi-tenant B2B SaaS application built with Node.js, Express.js, MongoDB (Mongoose), React (Vite), Tailwind CSS, Recharts, and JWT Authentication.

## Features
- Strict shared-schema multi-tenant isolation (indexed tenantId on all models)
- Middleware pipeline: verifyToken -> verifyTenantContext -> checkRole (403 Forbidden on cross-tenant mismatch)
- Workspace Switcher with scoped JWT re-issuance
- Role-Based Access Control (Owner, Admin, Member) & Subscription Plan limits
- Live Dark/Light mode & Multi-language translator (EN, HI, ES, GU)
- Security hardening (bcryptjs, helmet, express-rate-limit, express-mongo-sanitize, Audit Logs)

## Quick Start

1. Backend:
    cd server && npm install && npm run seed && npm run dev

2. Frontend:
    cd client && npm install && npm run dev
