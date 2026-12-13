import { Router } from 'express';
import {
  clearNotifications,
  listNotifications,
  markAllRead,
  markRead,
  removeNotification,
} from '../controllers/notificationController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.route('/').get(listNotifications).delete(clearNotifications);
router.patch('/read-all', markAllRead);
router.patch('/:id/read', markRead);
router.delete('/:id', removeNotification);

export default router;
