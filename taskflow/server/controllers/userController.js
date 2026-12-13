import User from '../models/User.js';
import Task from '../models/Task.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ROLES } from '../utils/constants.js';
import { EMAIL_RE, passwordError, throwIfErrors } from '../utils/validate.js';

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ name: 1 });
  res.json({ users });
});

// Admin: add a team member directly.
export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'member' } = req.body;
  const errors = {};
  if (typeof name !== 'string' || name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  if (typeof email !== 'string' || !EMAIL_RE.test(email)) errors.email = 'Enter a valid email address';
  const pw = passwordError(password);
  if (pw) errors.password = pw;
  if (!ROLES.includes(role)) errors.role = `Role must be one of: ${ROLES.join(', ')}`;
  throwIfErrors(errors);

  const user = await User.create({ name: name.trim(), email, password, role });
  res.status(201).json({ user });
});

export const updateRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!ROLES.includes(role)) throw new ApiError(400, 'Validation failed', { role: `Role must be one of: ${ROLES.join(', ')}` });
  if (req.params.id === req.user.id) throw new ApiError(400, 'You cannot change your own role');

  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  user.role = role;
  await user.save();
  res.json({ user });
});

export const deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id) throw new ApiError(400, 'You cannot delete your own account');
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  const open = await Task.countDocuments({ assignedTo: user._id, status: { $ne: 'Completed' } });
  if (open > 0) {
    throw new ApiError(409, `${user.name} still has ${open} open task(s). Reassign or complete them first.`);
  }
  await user.deleteOne();
  res.json({ message: 'User deleted' });
});
