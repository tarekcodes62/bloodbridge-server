import { Request, Response } from 'express';
import { ObjectId } from 'mongodb';
import { AuthenticatedRequest } from '../../middlewares/verify-token.js';
import { getUserById } from '../users/user.service.js';
import { getDonationRequestStatistics } from './donation-request.service.js';

import {
  createDonationRequest,
  getMyDonationRequests,
  getPendingDonationRequests,
  getDonationRequestById,
  updateDonationRequest,
  deleteDonationRequest,
  respondToDonationRequest,
  updateOwnDonationRequestStatus,
} from './donation-request.service.js';

import { DonationRequestStatus } from './donation-request.types.js';

// Helper: safely get route parameter
const getRequestId = (req: Request): string => {
  const param = req.params.requestId;
  return Array.isArray(param) ? param[0] : param;
};

// Create a donation request
export const createDonationRequestController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized!',
      });
    }

    const user = await getUserById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found!',
      });
    }

    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Blocked users cannot create donation requests.',
      });
    }

    const {
      recipientName,
      recipientDistrict,
      recipientUpazila,
      hospitalName,
      fullAddress,
      bloodGroup,
      donationDate,
      donationTime,
      requestMessage,
    } = req.body;

    const requiredFields = [
      recipientName,
      recipientDistrict,
      recipientUpazila,
      hospitalName,
      fullAddress,
      bloodGroup,
      donationDate,
      donationTime,
      requestMessage,
    ];

    if (requiredFields.some(field => !field)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields.',
      });
    }

    const newRequest = await createDonationRequest({
      requesterId: new ObjectId(userId),
      requesterName: user.name,
      requesterEmail: user.email,
      recipientName,
      recipientDistrict,
      recipientUpazila,
      hospitalName,
      fullAddress,
      bloodGroup,
      donationDate,
      donationTime,
      requestMessage,
    });

    return res.status(201).json({
      success: true,
      message: 'Donation request created successfully!',
      data: newRequest,
    });
  } catch (error) {
    console.error('Create donation request error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to create donation request.',
    });
  }
};

// Get my donation requests
export const getMyDonationRequestsController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized!',
      });
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 10);

    const allowedStatuses: DonationRequestStatus[] = [
      'pending',
      'inprogress',
      'done',
      'canceled',
    ];

    const status = req.query.status as DonationRequestStatus | undefined;

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid donation request status.',
      });
    }

    const result = await getMyDonationRequests(userId, page, limit, status);

    return res.status(200).json({
      success: true,
      message: 'Your donation requests retrieved successfully.',
      data: result,
    });
  } catch (error) {
    console.error('Get my donation requests error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve donation requests.',
    });
  }
};

// Get public pending donation requests
export const getPendingDonationRequestsController = async (
  req: Request,
  res: Response,
) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 10);

    const result = await getPendingDonationRequests(page, limit);

    return res.status(200).json({
      success: true,
      message: 'Pending donation requests retrieved successfully.',
      data: result,
    });
  } catch (error) {
    console.error('Get pending requests error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve pending donation requests.',
    });
  }
};

// Get donation request details
export const getDonationRequestDetailsController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const requestId = getRequestId(req);

    const request = await getDonationRequestById(requestId);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Donation request not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Donation request retrieved successfully.',
      data: request,
    });
  } catch (error) {
    console.error('Get donation request details error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve donation request.',
    });
  }
};

// Update my donation request
export const updateDonationRequestController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const userId = req.user?.id;
    const requestId = getRequestId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized!',
      });
    }

    const updated = await updateDonationRequest(requestId, userId, req.body);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Donation request not found or you are not the owner.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Donation request updated successfully.',
    });
  } catch (error) {
    console.error('Update donation request error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update donation request.',
    });
  }
};

// Delete my donation request
export const deleteDonationRequestController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const userId = req.user?.id;
    const requestId = getRequestId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized!',
      });
    }

    const deleted = await deleteDonationRequest(requestId, userId);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Donation request not found or you are not the owner.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Donation request deleted successfully.',
    });
  } catch (error) {
    console.error('Delete donation request error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to delete donation request.',
    });
  }
};

// Respond to a donation request
export const respondToDonationRequestController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const donorId = req.user?.id;
    const requestId = getRequestId(req);

    if (!donorId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized!',
      });
    }

    const donor = await getUserById(donorId);

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found.',
      });
    }

    if (donor.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Blocked users cannot respond to donation requests.',
      });
    }

    const responded = await respondToDonationRequest(
      requestId,
      donorId,
      donor.name,
      donor.email,
    );

    if (!responded) {
      return res.status(400).json({
        success: false,
        message: 'Unable to respond. The request may no longer be available.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'You have successfully responded to this request.',
    });
  } catch (error) {
    console.error('Respond to donation request error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to respond to donation request.',
    });
  }
};

// Mark my request as done or canceled
export const updateOwnDonationRequestStatusController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const userId = req.user?.id;
    const requestId = getRequestId(req);
    const { status } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized!',
      });
    }

    if (status !== 'done' && status !== 'canceled') {
      return res.status(400).json({
        success: false,
        message: 'Status must be either done or canceled.',
      });
    }

    const updated = await updateOwnDonationRequestStatus(
      requestId,
      userId,
      status,
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Request not found or status cannot be updated.',
      });
    }

    return res.status(200).json({
      success: true,
      message: `Donation request marked as ${status}.`,
    });
  } catch (error) {
    console.error('Update donation request status error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update donation request status.',
    });
  }
};

export const getDonationRequestStatisticsController = async (
  req: Request,
  res: Response,
) => {
  try {
    const period = req.query.period;

    if (period !== 'daily' && period !== 'weekly' && period !== 'monthly') {
      return res.status(400).json({
        success: false,
        message: 'Invalid statistics period.',
      });
    }

    const statistics = await getDonationRequestStatistics(period);

    return res.status(200).json({
      success: true,
      message: 'Donation request statistics retrieved successfully.',
      data: statistics,
    });
  } catch (error) {
    console.error('Donation request statistics error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve donation request statistics.',
    });
  }
};
