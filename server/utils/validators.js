const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const validateSignupPayload = (req, res, next) => {
  const { name, email, password, organizationName, inviteToken } = req.body || {};

  if (typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Full name must be at least 2 characters.',
    });
  }

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid work email address.',
    });
  }

  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 8 characters long.',
    });
  }

  if (!inviteToken && (typeof organizationName !== 'string' || organizationName.trim().length < 2)) {
    return res.status(400).json({
      success: false,
      message: 'Organization / Workspace name must be at least 2 characters.',
    });
  }

  req.body.name = name.trim();
  req.body.email = email.toLowerCase().trim();
  if (typeof organizationName === 'string') {
    req.body.organizationName = organizationName.trim();
  }
  next();
};

const validateSigninPayload = (req, res, next) => {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return res.status(400).json({
      success: false,
      message: 'Please enter a valid email address.',
    });
  }

  if (typeof password !== 'string' || password.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Password is required.',
    });
  }

  req.body.email = email.toLowerCase().trim();
  next();
};

const validateChangePasswordPayload = (req, res, next) => {
  const { currentPassword, newPassword } = req.body || {};

  if (typeof currentPassword !== 'string' || !currentPassword) {
    return res.status(400).json({
      success: false,
      message: 'Current password is required.',
    });
  }

  if (typeof newPassword !== 'string' || newPassword.length < 8) {
    return res.status(400).json({
      success: false,
      message: 'New password must be at least 8 characters long.',
    });
  }

  if (currentPassword === newPassword) {
    return res.status(400).json({
      success: false,
      message: 'New password must be different from your current password.',
    });
  }

  next();
};

module.exports = {
  validateSignupPayload,
  validateSigninPayload,
  validateChangePasswordPayload,
};
