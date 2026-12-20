require('dotenv').config({ path: '../.env' });
require('dotenv').config();

const BASE_URL = process.env.API_BASE_URL || `http://localhost:${process.env.PORT || 5001}/api`;

async function assertIsolation() {
  console.log(`Running TenantOS Isolation Check against ${BASE_URL}...`);

  const healthRes = await fetch(`${BASE_URL}/health`);
  if (healthRes.status !== 200) {
    throw new Error(`Health check failed with status ${healthRes.status}`);
  }
  console.log('PASS: /api/health returned 200 OK');

  const acmeLogin = await fetch(`${BASE_URL}/auth/signin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'aman@acmecorp.io', password: 'Password@123' }),
  });
  const acmeData = await acmeLogin.json();
  if (acmeLogin.status !== 200 || acmeData.activeTenant?.tenantId !== 'tenant_acme_902') {
    throw new Error('Acme Corp login or tenant binding failed');
  }
  console.log('PASS: Authenticated Aman Singh scoped to tenant_acme_902');

  const validRes = await fetch(`${BASE_URL}/dashboard/overview`, {
    headers: {
      Authorization: `Bearer ${acmeData.token}`,
      'x-tenant-id': 'tenant_acme_902',
    },
  });
  if (validRes.status !== 200) {
    throw new Error(`Expected 200 for authorized tenant, got ${validRes.status}`);
  }
  console.log('PASS: Authorized tenant dashboard access allowed (200 OK)');

  const crossRes = await fetch(`${BASE_URL}/dashboard/overview`, {
    headers: {
      Authorization: `Bearer ${acmeData.token}`,
      'x-tenant-id': 'tenant_delta_404',
    },
  });
  if (crossRes.status !== 403) {
    throw new Error(`SECURITY FAILURE: Expected 403 on cross-tenant access, got ${crossRes.status}`);
  }
  console.log('PASS: Cross-tenant request to tenant_delta_404 blocked (403 Forbidden)');

  const deltaLogin = await fetch(`${BASE_URL}/auth/signin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'priya@deltatech.io', password: 'Password@123' }),
  });
  const deltaData = await deltaLogin.json();
  if (deltaLogin.status !== 200 || deltaData.activeTenant?.tenantId !== 'tenant_delta_404') {
    throw new Error('Delta Tech login or tenant binding failed');
  }
  console.log('PASS: Authenticated Priya Sharma scoped to tenant_delta_404');
  console.log('All multi-tenant isolation checks passed!');
}

assertIsolation().catch((err) => {
  console.error('Isolation Check Error:', err.message);
  process.exit(1);
});
