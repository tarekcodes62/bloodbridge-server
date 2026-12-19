import { Response } from 'express';
import { AuthenticatedRequest } from '../../middlewares/verify-token.js';

import { getUserById, updateUserProfile } from './user.service.js';

// Get logged-in user's profile
export const getMyProfile = async (
  req: AuthenticatedRequest,
  res: Response,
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
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully.',
      data: user,
    });
  } catch (error) {
    console.error('Get profile error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve profile.',
    });
  }
};

// Update logged-in user's profile
export const updateMyProfile = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized! Please login first.',
      });
    }

    const { name, image, bloodGroup, district, upazila } = req.body;

    const updatedUser = await updateUserProfile(userId, {
      name,
      image,
      bloodGroup,
      district,
      upazila,
    });

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: updatedUser,
    });
  } catch (error) {
    console.error('Update profile error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update profile.',
    });
  }
};
