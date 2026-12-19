import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './verify-token.js';

type UserRole = 'admin' | 'donor' | 'volunteer';

export const authorizeRole = (...allowedRoles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized! Please login first.',
      });
    }

    if (!allowedRoles.includes(req.user.role as UserRole)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden! You do not have permission.',
      });
    }

    next();
  };
};
