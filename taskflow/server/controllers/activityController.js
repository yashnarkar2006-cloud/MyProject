import Activity from '../models/Activity.js';
import asyncHandler from '../utils/asyncHandler.js';

export const listActivities = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
  const activities = await Activity.find().sort({ createdAt: -1 }).limit(limit);
  res.json({ activities });
});
