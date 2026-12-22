import { Router } from 'express';

import { verifyToken } from '../../middlewares/verify-token.js';
import { loadCurrentUser } from '../../middlewares/load-current-user.js';
import { checkUserStatus } from '../../middlewares/check-user-status.js';
import { authorizeRole } from '../../middlewares/authorize-role.js';

import {
  createDonationRequestController,
  getMyDonationRequestsController,
  getPendingDonationRequestsController,
  getDonationRequestDetailsController,
  updateDonationRequestController,
  deleteDonationRequestController,
  respondToDonationRequestController,
  updateOwnDonationRequestStatusController,
  getDonationRequestStatisticsController,
} from './donation-request.controller.js';

const router = Router();

// Public: Get pending donation requests
router.get('/', getPendingDonationRequestsController);

// Donor: Create a donation request
router.post(
  '/',
  verifyToken,
  loadCurrentUser,
  checkUserStatus,
  authorizeRole('donor'),
  createDonationRequestController,
);

// Donor: Get own donation requests
router.get(
  '/my-requests',
  verifyToken,
  loadCurrentUser,
  authorizeRole('donor'),
  getMyDonationRequestsController,
);

router.get(
  '/statistics',
  verifyToken,
  loadCurrentUser,
  checkUserStatus,
  authorizeRole('admin'),
  getDonationRequestStatisticsController,
);

// Private: Get donation request details
router.get(
  '/:requestId',
  verifyToken,
  loadCurrentUser,
  getDonationRequestDetailsController,
);

// Donor: Respond to another donation request
router.patch(
  '/:requestId/respond',
  verifyToken,
  loadCurrentUser,
  checkUserStatus,
  authorizeRole('donor'),
  respondToDonationRequestController,
);

// Donor: Update own donation request
router.patch(
  '/:requestId',
  verifyToken,
  loadCurrentUser,
  checkUserStatus,
  authorizeRole('donor'),
  updateDonationRequestController,
);

// Donor: Delete own donation request
router.delete(
  '/:requestId',
  verifyToken,
  loadCurrentUser,
  checkUserStatus,
  authorizeRole('donor'),
  deleteDonationRequestController,
);

// Donor: Mark own request as done or canceled
router.patch(
  '/:requestId/status',
  verifyToken,
  loadCurrentUser,
  checkUserStatus,
  authorizeRole('donor'),
  updateOwnDonationRequestStatusController,
);

export default router;
