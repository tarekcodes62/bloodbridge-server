import { getDB } from '../../config/db.js';

export interface PublicStatistics {
  totalUsers: number;
  totalFunding: number;
  totalDonationRequests: number;
}

export const getPublicStatistics = async (): Promise<PublicStatistics> => {
  const db = getDB();

  const [totalUsers, totalDonationRequests, fundingResult] = await Promise.all([
    db.collection('users').countDocuments(),
    db.collection('donationRequests').countDocuments(),
    db
      .collection('fundings')
      .aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: '$amount' },
          },
        },
      ])
      .toArray(),
  ]);

  return {
    totalUsers,
    totalDonationRequests,
    totalFunding: fundingResult[0]?.total ?? 0,
  };
};
