import ApiError from './ApiError.js';
import { PRIORITIES, STATUSES } from './constants.js';

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidDate = (v) => v !== undefined && v !== null && v !== '' && !Number.isNaN(new Date(v).getTime());

export const passwordError = (pw) => {
  if (typeof pw !== 'string' || pw.length < 8) return 'Password must be at least 8 characters';
  if (!/[a-zA-Z]/.test(pw) || !/\d/.test(pw)) return 'Password must include letters and numbers';
  return null;
};

export const throwIfErrors = (errors) => {
  if (Object.keys(errors).length > 0) {
    throw new ApiError(400, 'Validation failed', errors);
  }
};

export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Validates task fields. With { partial: true } only the supplied fields are checked.
export function validateTaskInput(body, { partial = false } = {}) {
  const e = {};
  const has = (k) => body[k] !== undefined;

  if (!partial || has('title')) {
    if (typeof body.title !== 'string' || !body.title.trim()) e.title = 'Title is required';
    else if (body.title.trim().length > 120) e.title = 'Title must be 120 characters or fewer';
  }
  if (has('description') && typeof body.description !== 'string') e.description = 'Description must be text';
  if (has('description') && body.description?.length > 2000) e.description = 'Description is too long';
  if (has('priority') && !PRIORITIES.includes(body.priority)) e.priority = `Priority must be one of: ${PRIORITIES.join(', ')}`;
  if (has('status') && !STATUSES.includes(body.status)) e.status = `Status must be one of: ${STATUSES.join(', ')}`;
  if (has('category') && (typeof body.category !== 'string' || body.category.length > 40)) e.category = 'Category must be 40 characters or fewer';

  if (!partial || has('dueDate')) {
    if (!isValidDate(body.dueDate)) e.dueDate = 'A valid due date is required';
  }
  if (has('startDate') && body.startDate !== null && body.startDate !== '' && !isValidDate(body.startDate)) {
    e.startDate = 'Start date is invalid';
  }
  if (!e.dueDate && !e.startDate && isValidDate(body.startDate) && isValidDate(body.dueDate)) {
    if (new Date(body.dueDate) < new Date(body.startDate)) e.dueDate = 'Due date cannot be before the start date';
  }
  if (has('reminders')) {
    const ok =
      Array.isArray(body.reminders) &&
      body.reminders.length <= 10 &&
      body.reminders.every((m) => Number.isInteger(m) && m > 0 && m <= 60 * 24 * 30);
    if (!ok) e.reminders = 'Reminders must be a list of minutes (1 to 43200) before the due date';
  }
  return e;
}
