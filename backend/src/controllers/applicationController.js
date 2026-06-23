import Application, { APPLICATION_STATUSES } from '../models/Application.js';

/**
 * GET /api/applications  (protected)
 * Query params: status, platform, search, sort, page, limit
 * Returns the user's applications plus aggregate stats for the dashboard.
 */
export const getApplications = async (req, res, next) => {
  try {
    const { status, platform, search, sort = '-appliedDate' } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);

    const filter = { userId: req.user._id };
    if (status) filter.status = status;
    if (platform) filter.platform = platform;
    if (search) {
      filter.$or = [
        { company: { $regex: search, $options: 'i' } },
        { role: { $regex: search, $options: 'i' } },
      ];
    }

    const [items, total] = await Promise.all([
      Application.find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit),
      Application.countDocuments(filter),
    ]);

    res.json({
      applications: items,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/applications/stats  (protected)
 * Returns the dashboard statistics cards.
 */
export const getStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // First day of the current month.
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [total, appliedThisMonth, byStatus] = await Promise.all([
      Application.countDocuments({ userId }),
      Application.countDocuments({
        userId,
        appliedDate: { $gte: startOfMonth },
      }),
      Application.aggregate([
        { $match: { userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    // Normalise the aggregation into a {status: count} map.
    const statusMap = Object.fromEntries(
      APPLICATION_STATUSES.map((s) => [s, 0])
    );
    byStatus.forEach((row) => {
      if (row._id in statusMap) statusMap[row._id] = row.count;
    });

    res.json({
      total,
      appliedThisMonth,
      interviews: statusMap.Interview,
      rejected: statusMap.Rejected,
      offers: statusMap.Offer,
      applied: statusMap.Applied,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/applications/:id  (protected)
 */
export const getApplication = async (req, res, next) => {
  try {
    const app = await Application.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!app) return res.status(404).json({ message: 'Application not found.' });
    res.json({ application: app });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/applications/:id  (protected)
 * Editable fields: company, role, platform, status, appliedDate.
 */
export const updateApplication = async (req, res, next) => {
  try {
    const allowed = ['company', 'role', 'platform', 'status', 'appliedDate'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    if (
      updates.status &&
      !APPLICATION_STATUSES.includes(updates.status)
    ) {
      return res.status(400).json({
        message: `status must be one of: ${APPLICATION_STATUSES.join(', ')}`,
      });
    }

    const app = await Application.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!app) return res.status(404).json({ message: 'Application not found.' });
    res.json({ application: app });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/applications/:id  (protected)
 */
export const deleteApplication = async (req, res, next) => {
  try {
    const app = await Application.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!app) return res.status(404).json({ message: 'Application not found.' });
    res.json({ message: 'Application deleted.' });
  } catch (error) {
    next(error);
  }
};
