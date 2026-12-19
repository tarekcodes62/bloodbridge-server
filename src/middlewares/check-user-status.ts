import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './verify-token.js';

export const checkUserStatus = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized! Please login first.',
    });
  }

  if (req.user.status !== 'active') {
    return res.status(403).json({
      success: false,
      message: 'Your account is blocked. You cannot perform this action.',
    });
  }

  next();
};
