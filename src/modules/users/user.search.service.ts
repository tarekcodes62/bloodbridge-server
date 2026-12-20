import { getUsersCollection } from './user.model.js';
import { BloodGroup } from './user.types.js';

export type DonorSearchInput = {
  bloodGroup?: BloodGroup;
  district?: string;
  upazila?: string;
};

export const searchDonors = async (filters: DonorSearchInput) => {
  const usersCollection = getUsersCollection();

  const query: {
    role: 'donor';
    status: 'active';
    bloodGroup?: BloodGroup;
    district?: string;
    upazila?: string;
  } = {
    role: 'donor',
    status: 'active',
  };

  if (filters.bloodGroup) {
    query.bloodGroup = filters.bloodGroup;
  }

  if (filters.district) {
    query.district = filters.district;
  }

  if (filters.upazila) {
    query.upazila = filters.upazila;
  }

  const donors = await usersCollection
    .find(query)
    .project({
      name: 1,
      image: 1,
      bloodGroup: 1,
      district: 1,
      upazila: 1,
    })
    .toArray();

  return donors;
};
