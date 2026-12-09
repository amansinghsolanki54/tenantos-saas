const AuditLog = require('../models/AuditLog');

exports.getAuditLogs = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = { tenantId: req.tenantId };
    if (status && status !== 'All') filter.status = status;
    if (search) {
      filter.$or = [
        { action: { $regex: search, $options: 'i' } },
        { userEmail: { $regex: search, $options: 'i' } },
        { userName: { $regex: search, $options: 'i' } },
      ];
    }
    const logs = await AuditLog.find(filter).sort({ createdAt: -1 }).limit(100).lean();
    res.status(200).json({ success: true, logs });
  } catch (error) {
    next(error);
  }
};
