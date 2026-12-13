import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { forgotPassword, login, me, register, resetPassword, updateProfile } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: { message: 'Too many attempts. Please try again in a few minutes.' },
});

const router = Router();
router.post('/register', limiter, register);
router.post('/login', limiter, login);
router.post('/forgot-password', limiter, forgotPassword);
router.post('/reset-password/:token', limiter, resetPassword);
router.get('/me', protect, me);
router.patch('/me', protect, updateProfile);

export default router;
