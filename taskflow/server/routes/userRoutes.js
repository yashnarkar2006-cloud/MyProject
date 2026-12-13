import { Router } from 'express';
import { createUser, deleteUser, listUsers, updateRole } from '../controllers/userController.js';
import { authorize, protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.get('/', listUsers);
router.post('/', authorize('admin'), createUser);
router.patch('/:id/role', authorize('admin'), updateRole);
router.delete('/:id', authorize('admin'), deleteUser);

export default router;
