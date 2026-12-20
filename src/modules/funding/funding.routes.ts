import { Router } from 'express';
import { verifyToken } from '../../middlewares/verify-token.js';
import { loadCurrentUser } from '../../middlewares/load-current-user.js';
import { checkUserStatus } from '../../middlewares/check-user-status.js';
import { authorizeRole } from '../../middlewares/authorize-role.js';

import {
  getAllFundingsController,
  getTotalFundingController,
} from './funding.controller.js';

const router = Router();

// All logged-in active users can see funding history
router.get(
  '/',
  verifyToken,
  loadCurrentUser,
  checkUserStatus,
  getAllFundingsController,
);

// Only admin and volunteer can access total funding
router.get(
  '/total',
  verifyToken,
  loadCurrentUser,
  checkUserStatus,
  authorizeRole('admin', 'volunteer'),
  getTotalFundingController,
);

export default router;
