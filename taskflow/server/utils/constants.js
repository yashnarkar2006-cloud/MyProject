export const ROLES = ['admin', 'manager', 'member'];
export const STATUSES = ['To Do', 'In Progress', 'Under Review', 'Completed'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
export const NOTIFICATION_TYPES = ['assigned', 'reminder', 'overdue', 'status', 'completed'];

// Default reminder offsets in minutes before the due date: 1 day, 12 hours, 1 hour.
export const DEFAULT_REMINDERS = [1440, 720, 60];

export const canManage = (user) => user.role === 'admin' || user.role === 'manager';
