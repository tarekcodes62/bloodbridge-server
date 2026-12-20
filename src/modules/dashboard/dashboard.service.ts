import { getUsersCollection } from '../users/user.model.js';
import { getDonationRequestsCollection } from '../donation-requests/donation-request.model.js';
import { getTotalFunding } from '../funding/funding.service.js';

export const getDashboardStatistics = async () => {
  const usersCollection = getUsersCollection();
  const donationRequestsCollection = getDonationRequestsCollection();

  const [totalUsers, totalDonationRequests, totalFunding] = await Promise.all([
    usersCollection.countDocuments(),
    donationRequestsCollection.countDocuments(),
    getTotalFunding(),
  ]);

  return {
    totalUsers,
    totalFunding,
    totalDonationRequests,
  };
};
