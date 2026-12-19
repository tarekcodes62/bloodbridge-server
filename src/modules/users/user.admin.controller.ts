import { Response } from 'express';
import { AuthenticatedRequest } from '../../middlewares/verify-token.js';
import {
  getAllUsers,
  updateUserRole,
  updateUserStatus,
} from './user.admin.service.js';

import { UserRole, UserStatus } from './user.types.js';

// Get all users
export const getAllUsersController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

    const status = req.query.status as UserStatus | undefined;

    if (status && !['active', 'blocked'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user status.',
      });
    }

    const result = await getAllUsers(page, limit, status);

    return res.status(200).json({
      success: true,
      message: 'Users retrieved successfully.',
      data: result,
    });
  } catch (error) {
    console.error('Get all users error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve users.',
    });
  }
};

// Update user status
export const updateUserStatusController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const userId = Array.isArray(req.params.userId)
      ? req.params.userId[0]
      : req.params.userId;
    const { status } = req.body;

    if (userId === req.user?.id) {
      return res.status(403).json({
        success: false,
        message: 'You cannot change your own account status.',
      });
    }

    if (!['active', 'blocked'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user status.',
      });
    }

    const updated = await updateUserStatus(userId, status as UserStatus);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'User not found or status unchanged.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'User status updated successfully.',
    });
  } catch (error) {
    console.error('Update user status error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update user status.',
    });
  }
};

// Update user role
export const updateUserRoleController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const userId = Array.isArray(req.params.userId)
      ? req.params.userId[0]
      : req.params.userId;
    const { role } = req.body;

    if (userId === req.user?.id) {
      return res.status(403).json({
        success: false,
        message: 'You cannot change your own role.',
      });
    }

    if (!['admin', 'donor', 'volunteer'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user role.',
      });
    }

    const updated = await updateUserRole(userId, role as UserRole);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'User not found or role unchanged.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'User role updated successfully.',
    });
  } catch (error) {
    console.error('Update user role error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update user role.',
    });
  }
};
