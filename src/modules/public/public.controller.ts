import { Request, Response } from 'express';
import { getPublicStatistics } from './public.service.js';

export const getPublicStatisticsController = async (
  _req: Request,
  res: Response,
) => {
  try {
    const statistics = await getPublicStatistics();

    return res.status(200).json({
      success: true,
      message: 'Public statistics retrieved successfully.',
      data: statistics,
    });
  } catch (error) {
    console.error('Public statistics error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve public statistics.',
    });
  }
};
