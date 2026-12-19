import { ObjectId } from 'mongodb';
import { getUsersCollection } from './user.model.js';
import { UserDocument, UserRole, UserStatus } from './user.types.js';

// Get all users
export const getAllUsers = async (
  page = 1,
  limit = 10,
  status?: UserStatus,
) => {
  const usersCollection = getUsersCollection();

  const filter = status ? { status } : {};

  const skip = (page - 1) * limit;

  const [users, totalUsers] = await Promise.all([
    usersCollection
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray(),

    usersCollection.countDocuments(filter),
  ]);

  return {
    users,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalUsers / limit),
      totalUsers,
      limit,
    },
  };
};

// Update user status
export const updateUserStatus = async (
  userId: string,
  status: UserStatus,
): Promise<boolean> => {
  if (!ObjectId.isValid(userId)) {
    return false;
  }

  const usersCollection = getUsersCollection();

  const result = await usersCollection.updateOne(
    { _id: new ObjectId(userId) },
    {
      $set: {
        status,
        updatedAt: new Date(),
      },
    },
  );

  return result.modifiedCount > 0;
};

// Update user role
export const updateUserRole = async (
  userId: string,
  role: UserRole,
): Promise<boolean> => {
  if (!ObjectId.isValid(userId)) {
    return false;
  }

  const usersCollection = getUsersCollection();

  const result = await usersCollection.updateOne(
    { _id: new ObjectId(userId) },
    {
      $set: {
        role,
        updatedAt: new Date(),
      },
    },
  );

  return result.modifiedCount > 0;
};
