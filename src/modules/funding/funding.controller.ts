import { Request, Response } from 'express';
import { getAllFundings, getTotalFunding } from './funding.service.js';

export const getAllFundingsController = async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

    const result = await getAllFundings(page, limit);

    return res.status(200).json({
      success: true,
      message: 'Funding records retrieved successfully.',
      data: result,
    });
  } catch (error) {
    console.error('Get all fundings error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve funding records.',
    });
  }
};

export const getTotalFundingController = async (
  req: Request,
  res: Response,
) => {
  try {
    const totalFunding = await getTotalFunding();

    return res.status(200).json({
      success: true,
      message: 'Total funding retrieved successfully.',
      data: {
        totalFunding,
      },
    });
  } catch (error) {
    console.error('Get total funding error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve total funding.',
    });
  }
};
