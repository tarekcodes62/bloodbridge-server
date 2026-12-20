import { Request, Response } from 'express';
import { z } from 'zod';
import { searchDonors } from './user.search.service.js';

const donorSearchSchema = z.object({
  bloodGroup: z
    .enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])
    .optional(),

  district: z.string().trim().min(1).optional(),
  upazila: z.string().trim().min(1).optional(),
});

export const searchDonorsController = async (req: Request, res: Response) => {
  try {
    const validation = donorSearchSchema.safeParse(req.query);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid donor search filters.',
        errors: validation.error.issues,
      });
    }

    const filters = validation.data;

    // Require at least one search filter
    if (!filters.bloodGroup && !filters.district && !filters.upazila) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one search filter.',
      });
    }

    const donors = await searchDonors(filters);

    return res.status(200).json({
      success: true,
      message: 'Donor search completed successfully.',
      data: donors,
    });
  } catch (error) {
    console.error('Donor search error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to search donors.',
    });
  }
};
