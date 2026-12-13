import crypto from 'crypto';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { signToken } from '../utils/generateToken.js';
import { EMAIL_RE, passwordError, throwIfErrors } from '../utils/validate.js';

const sendAuth = (res, user, status = 200) => res.status(status).json({ token: signToken(user._id), user });

const sha256 = (v) => crypto.createHash('sha256').update(v).digest('hex');

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const errors = {};
  if (typeof name !== 'string' || name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  if (typeof email !== 'string' || !EMAIL_RE.test(email)) errors.email = 'Enter a valid email address';
  const pw = passwordError(password);
  if (pw) errors.password = pw;
  throwIfErrors(errors);

  if (await User.findOne({ email: email.toLowerCase() })) {
    throw new ApiError(409, 'An account with this email already exists', { email: 'Email already registered' });
  }

  // The very first account becomes the administrator; everyone after is a member.
  const isFirst = (await User.estimatedDocumentCount()) === 0;
  const user = await User.create({ name: name.trim(), email, password, role: isFirst ? 'admin' : 'member' });
  sendAuth(res, user, 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const errors = {};
  if (typeof email !== 'string' || !EMAIL_RE.test(email)) errors.email = 'Enter a valid email address';
  if (typeof password !== 'string' || !password) errors.password = 'Password is required';
  throwIfErrors(errors);

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  sendAuth(res, user);
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, profileImage, currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  const errors = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
    else user.name = name.trim();
  }
  if (profileImage !== undefined) {
    if (typeof profileImage !== 'string' || profileImage.length > 500) errors.profileImage = 'Profile image must be a URL';
    else user.profileImage = profileImage;
  }
  if (newPassword !== undefined) {
    const pw = passwordError(newPassword);
    if (pw) errors.newPassword = pw;
    else if (!currentPassword || !(await user.matchPassword(currentPassword))) {
      errors.currentPassword = 'Current password is incorrect';
    } else user.password = newPassword;
  }
  throwIfErrors(errors);

  await user.save();
  res.json({ user });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (typeof email !== 'string' || !EMAIL_RE.test(email)) {
    throw new ApiError(400, 'Validation failed', { email: 'Enter a valid email address' });
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = sha256(token);
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    // No email service is configured yet, so the link is printed to the server console.
    const link = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${token}`;
    console.log(`\n[password reset] ${user.email}\n${link}\n(valid for 30 minutes)\n`);
  }

  // Same response whether or not the account exists, so emails cannot be probed.
  res.json({ message: 'If an account exists for that email, a reset link has been sent.' });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const pw = passwordError(req.body.password);
  if (pw) throw new ApiError(400, 'Validation failed', { password: pw });

  const user = await User.findOne({
    resetPasswordToken: sha256(req.params.token),
    resetPasswordExpires: { $gt: new Date() },
  }).select('+resetPasswordToken +resetPasswordExpires');
  if (!user) throw new ApiError(400, 'This reset link is invalid or has expired');

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
  sendAuth(res, user);
});
