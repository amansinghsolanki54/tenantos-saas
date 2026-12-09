const jwt = require('jsonwebtoken');

const generateToken = ({ userId, tenantId, role }) => {
  return jwt.sign({ userId, tenantId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

const generateTenantIdentifiers = (orgName) => {
  const cleanSlug =
    orgName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 18) || 'org';
  const suffix = Math.floor(100 + Math.random() * 900);
  const tenantId = `tenant_${cleanSlug}_${suffix}`;
  const code = `${cleanSlug.replace(/_/g, '').slice(0, 5).toUpperCase()}-${suffix}`;
  const slug = `${cleanSlug.replace(/_/g, '-')}-${suffix}`;
  return { tenantId, code, slug };
};

module.exports = { generateToken, getCookieOptions, generateTenantIdentifiers };
