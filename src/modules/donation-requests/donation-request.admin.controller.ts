import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../../middlewares/verify-token.js';

import {
  getAllDonationRequests,
  updateAnyDonationRequest,
  deleteAnyDonationRequest,
  updateAnyDonationRequestStatus,
  getDonationRequestStatistics,
} from './donation-request.service.js';

import { DonationRequestStatus } from './donation-request.types.js';

const getRequestId = (req: Request): string => {
  const param = req.params.requestId;
  return Array.isArray(param) ? param[0] : param;
};

const allowedStatuses: DonationRequestStatus[] = [
  'pending',
  'inprogress',
  'done',
  'canceled',
];

// Admin & Volunteer: Get all donation requests
export const getAllDonationRequestsController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 10);

    const status = req.query.status as DonationRequestStatus | undefined;

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid donation request status.',
      });
    }

    const result = await getAllDonationRequests(page, limit, status);

    return res.status(200).json({
      success: true,
      message: 'Donation requests retrieved successfully.',
      data: result,
    });
  } catch (error) {
    console.error('Get all donation requests error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve donation requests.',
    });
  }
};

// Admin: Update any donation request
export const adminUpdateDonationRequestController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const requestId = getRequestId(req);

    const updated = await updateAnyDonationRequest(requestId, req.body);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Donation request not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Donation request updated successfully.',
    });
  } catch (error) {
    console.error('Admin update donation request error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update donation request.',
    });
  }
};

// Admin: Delete any donation request
export const adminDeleteDonationRequestController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const requestId = getRequestId(req);

    const deleted = await deleteAnyDonationRequest(requestId);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Donation request not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Donation request deleted successfully.',
    });
  } catch (error) {
    console.error('Admin delete donation request error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to delete donation request.',
    });
  }
};

// Admin & Volunteer: Update donation request status
export const updateAnyDonationRequestStatusController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const requestId = getRequestId(req);
    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid donation request status.',
      });
    }

    const updated = await updateAnyDonationRequestStatus(requestId, status);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Donation request not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Donation request status updated successfully.',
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
