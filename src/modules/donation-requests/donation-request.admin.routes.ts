import { Router } from 'express';

import { verifyToken } from '../../middlewares/verify-token.js';
import { loadCurrentUser } from '../../middlewares/load-current-user.js';
import { checkUserStatus } from '../../middlewares/check-user-status.js';
import { authorizeRole } from '../../middlewares/authorize-role.js';

import {
  getAllDonationRequestsController,
  adminUpdateDonationRequestController,
  adminDeleteDonationRequestController,
  updateAnyDonationRequestStatusController,
  getDonationRequestStatisticsController,
} from './donation-request.admin.controller.js';

const router = Router();

// Admin & Volunteer: View all donation requests
router.get(
  '/',
  verifyToken,
  loadCurrentUser,
  checkUserStatus,
  authorizeRole('admin', 'volunteer'),
  getAllDonationRequestsController,
);

router.get(
  '/statistics',
  verifyToken,
  loadCurrentUser,
  checkUserStatus,
  authorizeRole('admin'),
  getDonationRequestStatisticsController,
);

// Admin only: Update any donation request
router.patch(
  '/:requestId',
  verifyToken,
  loadCurrentUser,
  checkUserStatus,
  authorizeRole('admin'),
  adminUpdateDonationRequestController,
);

// Admin only: Delete any donation request
router.delete(
  '/:requestId',
  verifyToken,
  loadCurrentUser,
  checkUserStatus,
  authorizeRole('admin'),
  adminDeleteDonationRequestController,
);

// Admin & Volunteer: Update donation request status
router.patch(
  '/:requestId/status',
  verifyToken,
  loadCurrentUser,
  checkUserStatus,
  authorizeRole('admin', 'volunteer'),
  updateAnyDonationRequestStatusController,
);

export default router;
