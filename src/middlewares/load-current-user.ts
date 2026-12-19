import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './verify-token.js';
import { getUserById } from '../modules/users/user.service.js';

export const loadCurrentUser = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized! Please login first.',
      });
    }

    const user = await getUserById(userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account not found.',
      });
    }

    // Refresh role and status from the database
    req.user = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      status: user.status,
    };

    next();
  } catch (error) {
    console.error('Load current user error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to verify user account.',
    });
  }
};
