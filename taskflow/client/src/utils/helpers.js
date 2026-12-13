import {
  differenceInCalendarDays,
  format,
  formatDistanceToNowStrict,
  isBefore,
  isSameDay,
  startOfDay,
} from 'date-fns';

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');

export const isCompleted = (task) => task.status === 'Completed';

export const isOverdue = (task, now = new Date()) =>
  !isCompleted(task) && isBefore(new Date(task.dueDate), now);

export const isDueToday = (task, now = new Date()) =>
  !isCompleted(task) && isSameDay(new Date(task.dueDate), now);

export const formatDate = (d) => format(new Date(d), 'MMM d, yyyy');
export const formatDateTime = (d) => format(new Date(d), 'MMM d, h:mm a');
export const timeAgo = (d) => `${formatDistanceToNowStrict(new Date(d))} ago`;

export const dueLabel = (task, now = new Date()) => {
  const due = new Date(task.dueDate);
  const days = differenceInCalendarDays(startOfDay(due), startOfDay(now));
  if (isCompleted(task)) return 'Completed';
  if (isBefore(due, now) && days === 0) return 'Overdue today';
  if (days < 0) return `Overdue by ${Math.abs(days)}d`;
  if (days === 0) return `Due today, ${format(due, 'h:mm a')}`;
  if (days === 1) return 'Due tomorrow';
  return `Due in ${days} days`;
};

export const percent = (part, total) => (total === 0 ? 0 : Math.round((part / total) * 100));

export const reminderLabel = (minutes) => {
  if (minutes % 1440 === 0) {
    const d = minutes / 1440;
    return `${d} day${d > 1 ? 's' : ''} before`;
  }
  if (minutes % 60 === 0) {
    const h = minutes / 60;
    return `${h} hour${h > 1 ? 's' : ''} before`;
  }
  return `${minutes} minutes before`;
};
