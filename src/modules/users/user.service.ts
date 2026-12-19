import { ObjectId } from 'mongodb';
import { getUsersCollection } from './user.model.js';
import { UserDocument } from './user.types.js';

export type UpdateUserProfileInput = {
  name?: string;
  image?: string | null;
  bloodGroup?: UserDocument['bloodGroup'];
  district?: string;
  upazila?: string;
};

// Get user profile by ID
export const getUserById = async (
  userId: string,
): Promise<UserDocument | null> => {
  if (!ObjectId.isValid(userId)) {
    return null;
  }

  const usersCollection = getUsersCollection();

  return usersCollection.findOne({
    _id: new ObjectId(userId),
  });
};

// Update user profile
export const updateUserProfile = async (
  userId: string,
  payload: UpdateUserProfileInput,
): Promise<UserDocument | null> => {
  if (!ObjectId.isValid(userId)) {
    return null;
  }

  const usersCollection = getUsersCollection();

  const updateData = {
    ...payload,
    updatedAt: new Date(),
  };

  await usersCollection.updateOne(
    { _id: new ObjectId(userId) },
    { $set: updateData },
  );

  return usersCollection.findOne({
    _id: new ObjectId(userId),
  });
};
