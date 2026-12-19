import { Router } from 'express';

import { verifyToken } from '../../middlewares/verify-token.js';
import { authorizeRole } from '../../middlewares/authorize-role.js';
import { checkUserStatus } from '../../middlewares/check-user-status.js';
import { loadCurrentUser } from '../../middlewares/load-current-user.js';

import {
  getAllUsersController,
  updateUserStatusController,
  updateUserRoleController,
} from './user.admin.controller.js';

const router = Router();

// All users
router.get(
  '/',
  verifyToken,
  loadCurrentUser,
  checkUserStatus,
  authorizeRole('admin'),
  getAllUsersController,
);

// Block or unblock user
router.patch(
  '/:userId/status',
  verifyToken,
  loadCurrentUser,
  checkUserStatus,
  authorizeRole('admin'),
  updateUserStatusController,
);

// Change user role
router.patch(
  '/:userId/role',
  verifyToken,
  loadCurrentUser,
  checkUserStatus,
  authorizeRole('admin'),
  updateUserRoleController,
);

export default router;
