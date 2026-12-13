import Notification from '../models/Notification.js';
import Activity from '../models/Activity.js';

// Phase 3 hooks Socket.IO in here so new notifications are pushed live.
let onCreated = null;
export const setNotificationListener = (fn) => {
  onCreated = fn;
};

// Notifications and activity must never make the main request fail.
export async function notify(userId, { title, message, type, relatedTaskId = null }) {
  try {
    const doc = await Notification.create({ userId, title, message, type, relatedTaskId });
    if (onCreated) onCreated(doc);
    return doc;
  } catch (err) {
    console.error('Failed to create notification:', err.message);
    return null;
  }
}

export async function logActivity({ userId, action, task, detail = '' }) {
  try {
    await Activity.create({ userId, action, taskId: task._id, taskTitle: task.title, detail });
  } catch (err) {
    console.error('Failed to log activity:', err.message);
  }
}
