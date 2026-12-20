import { Router } from 'express';
import { verifyToken } from '../../middlewares/verify-token.js';
import { loadCurrentUser } from '../../middlewares/load-current-user.js';
import { checkUserStatus } from '../../middlewares/check-user-status.js';
import { authorizeRole } from '../../middlewares/authorize-role.js';
import { getDashboardStatisticsController } from './dashboard.controller.js';

const router = Router();

router.get(
  '/statistics',
  verifyToken,
  loadCurrentUser,
  checkUserStatus,
  authorizeRole('admin', 'volunteer'),
  getDashboardStatisticsController,
);

export default router;
