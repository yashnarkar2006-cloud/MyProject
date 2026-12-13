export const STATUSES = ['To Do', 'In Progress', 'Under Review', 'Completed'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

export const PRIORITY_COLORS = {
  Low: '#22c55e',
  Medium: '#3B82F6',
  High: '#f97316',
  Urgent: '#ef4444',
};

export const STATUS_COLORS = {
  'To Do': '#94a3b8',
  'In Progress': '#3B82F6',
  'Under Review': '#f59e0b',
  Completed: '#22c55e',
};

export const PRIORITY_BADGE = {
  Low: 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400',
  Medium: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
  High: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400',
  Urgent: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400',
};

export const STATUS_BADGE = {
  'To Do': 'bg-slate-100 text-slate-600 dark:bg-slate-500/10 dark:text-slate-300',
  'In Progress': 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
  'Under Review': 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
  Completed: 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400',
};

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: 'LayoutDashboard', end: true },
  { to: '/my-tasks', label: 'My Tasks', icon: 'CheckSquare' },
  { to: '/tasks', label: 'All Tasks', icon: 'ListTodo' },
  { to: '/assigned', label: 'Assigned Tasks', icon: 'UserCheck' },
  { to: '/calendar', label: 'Calendar', icon: 'CalendarDays' },
  { to: '/team', label: 'Team Members', icon: 'Users' },
  { to: '/notifications', label: 'Notifications', icon: 'Bell' },
  { to: '/settings', label: 'Settings', icon: 'Settings' },
];
