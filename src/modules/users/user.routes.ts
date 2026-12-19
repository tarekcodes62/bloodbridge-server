import { Router } from 'express';
import { verifyToken } from '../../middlewares/verify-token.js';
import { checkUserStatus } from '../../middlewares/check-user-status.js';

import { getMyProfile, updateMyProfile } from './user.controller.js';

const router = Router();

// Get logged-in user's profile
router.get('/profile', verifyToken, getMyProfile);

// Update logged-in user's profile
router.patch('/profile', verifyToken, checkUserStatus, updateMyProfile);

export default router;
