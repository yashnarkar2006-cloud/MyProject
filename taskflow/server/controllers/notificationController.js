import mongoose from 'mongoose';
import Notification from '../models/Notification.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const owned = async (req) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid notification id');
  const n = await Notification.findOne({ _id: req.params.id, userId: req.user._id });
  if (!n) throw new ApiError(404, 'Notification not found');
  return n;
};

export const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(200);
  const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });
  res.json({ notifications, unreadCount });
});

export const markRead = asyncHandler(async (req, res) => {
  const n = await owned(req);
  n.isRead = true;
  await n.save();
  res.json({ notification: n });
});

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });
  res.json({ message: 'All notifications marked as read' });
});

export const removeNotification = asyncHandler(async (req, res) => {
  const n = await owned(req);
  await n.deleteOne();
  res.json({ message: 'Notification deleted' });
});

export const clearNotifications = asyncHandler(async (req, res) => {
  await Notification.deleteMany({ userId: req.user._id });
  res.json({ message: 'Notifications cleared' });
});
