import { Router } from 'express';
import { verifyToken } from '../../middlewares/verify-token.js';
import { loadCurrentUser } from '../../middlewares/load-current-user.js';
import { checkUserStatus } from '../../middlewares/check-user-status.js';
import { createCheckoutSessionController } from './payment.controller.js';
import { verifyCheckoutSessionController } from './payment.controller.js';

const router = Router();

// Existing middleware pattern and checkout route keep unchanged.

router.post(
  '/verify-session',
  verifyToken,
  loadCurrentUser,
  checkUserStatus,
  verifyCheckoutSessionController,
);

router.post(
  '/create-checkout-session',
  verifyToken,
  loadCurrentUser,
  checkUserStatus,
  createCheckoutSessionController,
);

export default router;
