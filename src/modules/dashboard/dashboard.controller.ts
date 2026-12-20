import { Request, Response } from 'express';
import { getDashboardStatistics } from './dashboard.service.js';

export const getDashboardStatisticsController = async (
  req: Request,
  res: Response,
) => {
  try {
    const statistics = await getDashboardStatistics();

    return res.status(200).json({
      success: true,
      message: 'Dashboard statistics retrieved successfully.',
      data: statistics,
    });
  } catch (error) {
    console.error('Dashboard statistics error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard statistics.',
    });
  }
};
