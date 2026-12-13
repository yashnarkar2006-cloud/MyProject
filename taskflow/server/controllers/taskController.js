import mongoose from 'mongoose';
import Task from '../models/Task.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { canManage, DEFAULT_REMINDERS } from '../utils/constants.js';
import { escapeRegex, throwIfErrors, validateTaskInput } from '../utils/validate.js';
import { logActivity, notify } from '../utils/notify.js';

const isId = (v) => mongoose.isValidObjectId(v);

async function loadTask(id) {
  if (!isId(id)) throw new ApiError(400, 'Invalid task id');
  const task = await Task.findById(id);
  if (!task) throw new ApiError(404, 'Task not found');
  return task;
}

async function requireUser(id, field = 'assignedTo') {
  if (!isId(id)) throw new ApiError(400, 'Validation failed', { [field]: 'Choose a valid team member' });
  const user = await User.findById(id);
  if (!user) throw new ApiError(400, 'Validation failed', { [field]: 'That team member does not exist' });
  return user;
}

export const listTasks = asyncHandler(async (req, res) => {
  const { status, priority, category, assignedTo, assignedBy, search, overdue } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (category) filter.category = category;
  if (assignedTo) {
    if (!isId(assignedTo)) throw new ApiError(400, 'Invalid assignedTo');
    filter.assignedTo = assignedTo;
  }
  if (assignedBy) {
    if (!isId(assignedBy)) throw new ApiError(400, 'Invalid assignedBy');
    filter.assignedBy = assignedBy;
  }
  if (search) filter.title = { $regex: escapeRegex(String(search)), $options: 'i' };
  if (overdue === 'true') {
    filter.dueDate = { $lt: new Date() };
    filter.status = { $ne: 'Completed' };
  }
  const tasks = await Task.find(filter).sort({ dueDate: 1 });
  res.json({ tasks });
});

export const getTask = asyncHandler(async (req, res) => {
  res.json({ task: await loadTask(req.params.id) });
});

export const createTask = asyncHandler(async (req, res) => {
  const body = req.body;
  throwIfErrors(validateTaskInput(body));

  const assigneeId = body.assignedTo || req.user.id;
  const assignee = await requireUser(assigneeId);
  if (assignee.id !== req.user.id && !canManage(req.user)) {
    throw new ApiError(403, 'Only admins and managers can assign tasks to other people');
  }

  const status = body.status || 'To Do';
  const task = await Task.create({
    title: body.title.trim(),
    description: body.description || '',
    assignedBy: req.user._id,
    assignedTo: assignee._id,
    priority: body.priority || 'Medium',
    status,
    startDate: body.startDate ? new Date(body.startDate) : new Date(),
    dueDate: new Date(body.dueDate),
    category: body.category?.trim() || 'General',
    reminders: body.reminders ?? DEFAULT_REMINDERS,
    completedAt: status === 'Completed' ? new Date() : null,
  });

  await logActivity({ userId: req.user._id, action: 'created', task });
  if (assignee.id !== req.user.id) {
    await logActivity({ userId: req.user._id, action: 'assigned', task, detail: `to ${assignee.name}` });
    await notify(assignee._id, {
      title: 'New task assigned',
      message: `${req.user.name} assigned you "${task.title}".`,
      type: 'assigned',
      relatedTaskId: task._id,
    });
  }
  res.status(201).json({ task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await loadTask(req.params.id);
  const body = req.body;
  const actor = req.user;

  const isOwner = task.assignedBy.equals(actor._id);
  const isAssignee = task.assignedTo.equals(actor._id);
  const fullAccess = canManage(actor) || isOwner;
  if (!fullAccess && !isAssignee) throw new ApiError(403, 'You do not have permission to edit this task');

  // Assignees without full access may only move the task between statuses.
  if (!fullAccess) {
    const extra = Object.keys(body).filter((k) => k !== 'status');
    if (extra.length > 0) throw new ApiError(403, 'You can only update the status of tasks assigned to you');
    if (body.status === undefined) throw new ApiError(400, 'Validation failed', { status: 'Status is required' });
  }

  // Validate against the merged result so cross-field rules (start <= due) hold on partial updates.
  const merged = {
    ...body,
    ...(body.dueDate === undefined ? { dueDate: task.dueDate } : {}),
    ...(body.startDate === undefined ? { startDate: task.startDate } : {}),
  };
  throwIfErrors(validateTaskInput(merged, { partial: true }));

  const prevStatus = task.status;
  const prevDue = task.dueDate.getTime();
  const prevAssignee = task.assignedTo;

  if (fullAccess) {
    if (body.title !== undefined) task.title = body.title.trim();
    if (body.description !== undefined) task.description = body.description;
    if (body.priority !== undefined) task.priority = body.priority;
    if (body.category !== undefined) task.category = body.category.trim() || 'General';
    if (body.startDate !== undefined) task.startDate = body.startDate ? new Date(body.startDate) : task.startDate;
    if (body.dueDate !== undefined) task.dueDate = new Date(body.dueDate);
    if (body.reminders !== undefined) task.reminders = body.reminders;

    if (body.assignedTo !== undefined && body.assignedTo !== task.assignedTo.toString()) {
      const assignee = await requireUser(body.assignedTo);
      if (assignee.id !== actor.id && !canManage(actor)) {
        throw new ApiError(403, 'Only admins and managers can assign tasks to other people');
      }
      task.assignedTo = assignee._id;
      task.assignedBy = actor._id;
    }
  }

  if (body.status !== undefined) {
    task.status = body.status;
    task.completedAt = body.status === 'Completed' ? task.completedAt || new Date() : null;
  }

  // A new due date or a reopened task means reminders should fire again.
  if (task.dueDate.getTime() !== prevDue || (prevStatus === 'Completed' && task.status !== 'Completed')) {
    task.remindersSent = [];
    task.dueNotified = false;
    task.overdueNotified = false;
  }

  await task.save();

  // --- Side effects: activity + notifications ---
  const reassigned = !task.assignedTo.equals(prevAssignee);
  if (reassigned) {
    const assignee = await User.findById(task.assignedTo);
    await logActivity({ userId: actor._id, action: 'assigned', task, detail: `to ${assignee?.name}` });
    if (!task.assignedTo.equals(actor._id)) {
      await notify(task.assignedTo, {
        title: 'New task assigned',
        message: `${actor.name} assigned you "${task.title}".`,
        type: 'assigned',
        relatedTaskId: task._id,
      });
    }
  }

  if (task.status !== prevStatus) {
    const completed = task.status === 'Completed';
    await logActivity({
      userId: actor._id,
      action: completed ? 'completed' : 'moved',
      task,
      detail: completed ? '' : `to ${task.status}`,
    });

    const recipients = new Map();
    if (!task.assignedBy.equals(actor._id)) recipients.set(task.assignedBy.toString(), task.assignedBy);
    // A newly assigned person already got an "assigned" notification, so skip the duplicate.
    if (!reassigned && !task.assignedTo.equals(actor._id)) recipients.set(task.assignedTo.toString(), task.assignedTo);
    for (const uid of recipients.values()) {
      const isCreator = uid.equals(task.assignedBy);
      await notify(uid, {
        title: completed && isCreator ? 'Task completed' : 'Status changed',
        message: completed
          ? `${actor.name} completed "${task.title}".`
          : `${actor.name} moved "${task.title}" to ${task.status}.`,
        type: completed && isCreator ? 'completed' : 'status',
        relatedTaskId: task._id,
      });
    }
  } else if (!reassigned && fullAccess) {
    await logActivity({ userId: actor._id, action: 'updated', task });
  }

  res.json({ task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await loadTask(req.params.id);
  const allowed = req.user.role === 'admin' || task.assignedBy.equals(req.user._id);
  if (!allowed) throw new ApiError(403, 'Only the task creator or an admin can delete this task');

  await task.deleteOne();
  await logActivity({ userId: req.user._id, action: 'deleted', task });
  res.json({ message: 'Task deleted' });
});
