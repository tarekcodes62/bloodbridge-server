import { ObjectId, Filter } from 'mongodb';
import { getDonationRequestsCollection } from './donation-request.model.js';
import {
  DonationRequestDocument,
  DonationRequestStatus,
} from './donation-request.types.js';

type CreateDonationRequestInput = Omit<
  DonationRequestDocument,
  | '_id'
  | 'status'
  | 'donorId'
  | 'donorName'
  | 'donorEmail'
  | 'createdAt'
  | 'updatedAt'
>;

export const createDonationRequest = async (
  payload: CreateDonationRequestInput,
) => {
  const collection = getDonationRequestsCollection();

  const newRequest: DonationRequestDocument = {
    ...payload,
    _id: new ObjectId(),
    status: 'pending',
    donorId: null,
    donorName: null,
    donorEmail: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  await collection.insertOne(newRequest);

  return newRequest;
};

// Get all requests created by a donor
export const getMyDonationRequests = async (
  userId: string,
  page = 1,
  limit = 10,
  status?: DonationRequestStatus,
) => {
  const collection = getDonationRequestsCollection();

  const filter = {
    requesterId: new ObjectId(userId),
    ...(status ? { status } : {}),
  };

  const skip = (page - 1) * limit;

  const [requests, totalRequests] = await Promise.all([
    collection
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray(),

    collection.countDocuments(filter),
  ]);

  return {
    requests,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalRequests / limit),
      totalRequests,
      limit,
    },
  };
};

// Get public pending requests
export const getPendingDonationRequests = async (page = 1, limit = 10) => {
  const collection = getDonationRequestsCollection();

  const filter = { status: 'pending' as const };
  const skip = (page - 1) * limit;

  const [requests, totalRequests] = await Promise.all([
    collection
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray(),

    collection.countDocuments(filter),
  ]);

  return {
    requests,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalRequests / limit),
      totalRequests,
      limit,
    },
  };
};

// Get request details by ID
export const getDonationRequestById = async (
  requestId: string,
): Promise<DonationRequestDocument | null> => {
  if (!ObjectId.isValid(requestId)) {
    return null;
  }

  const collection = getDonationRequestsCollection();

  return collection.findOne({
    _id: new ObjectId(requestId),
  });
};

// Update own donation request
export type UpdateDonationRequestInput = Partial<
  Pick<
    DonationRequestDocument,
    | 'recipientName'
    | 'recipientDistrict'
    | 'recipientUpazila'
    | 'hospitalName'
    | 'fullAddress'
    | 'bloodGroup'
    | 'donationDate'
    | 'donationTime'
    | 'requestMessage'
  >
>;

export const updateDonationRequest = async (
  requestId: string,
  userId: string,
  payload: UpdateDonationRequestInput,
): Promise<boolean> => {
  if (!ObjectId.isValid(requestId) || !ObjectId.isValid(userId)) {
    return false;
  }

  const collection = getDonationRequestsCollection();

  const result = await collection.updateOne(
    {
      _id: new ObjectId(requestId),
      requesterId: new ObjectId(userId),
    },
    {
      $set: {
        ...payload,
        updatedAt: new Date(),
      },
    },
  );

  return result.matchedCount > 0;
};

// Delete own donation request
export const deleteDonationRequest = async (
  requestId: string,
  userId: string,
): Promise<boolean> => {
  if (!ObjectId.isValid(requestId) || !ObjectId.isValid(userId)) {
    return false;
  }

  const collection = getDonationRequestsCollection();

  const result = await collection.deleteOne({
    _id: new ObjectId(requestId),
    requesterId: new ObjectId(userId),
  });

  return result.deletedCount > 0;
};

// Respond to a pending donation request
export const respondToDonationRequest = async (
  requestId: string,
  donorId: string,
  donorName: string,
  donorEmail: string,
): Promise<boolean> => {
  if (!ObjectId.isValid(requestId) || !ObjectId.isValid(donorId)) {
    return false;
  }

  const collection = getDonationRequestsCollection();

  const result = await collection.updateOne(
    {
      _id: new ObjectId(requestId),
      status: 'pending',
      requesterId: { $ne: new ObjectId(donorId) },
    },
    {
      $set: {
        status: 'inprogress',
        donorId: new ObjectId(donorId),
        donorName,
        donorEmail,
        updatedAt: new Date(),
      },
    },
  );

  return result.modifiedCount > 0;
};

// Request owner marks donation as done or canceled
export const updateOwnDonationRequestStatus = async (
  requestId: string,
  userId: string,
  status: 'done' | 'canceled',
): Promise<boolean> => {
  if (!ObjectId.isValid(requestId) || !ObjectId.isValid(userId)) {
    return false;
  }

  const collection = getDonationRequestsCollection();

  const result = await collection.updateOne(
    {
      _id: new ObjectId(requestId),
      requesterId: new ObjectId(userId),
      status: 'inprogress',
    },
    {
      $set: {
        status,
        updatedAt: new Date(),
      },
    },
  );

  return result.modifiedCount > 0;
};

// Get all donation requests (Admin & Volunteer)
export const getAllDonationRequests = async (
  page = 1,
  limit = 10,
  status?: DonationRequestStatus,
) => {
  const collection = getDonationRequestsCollection();

  const filter: Filter<DonationRequestDocument> = status ? { status } : {};

  const skip = (page - 1) * limit;

  const [requests, totalRequests] = await Promise.all([
    collection
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray(),

    collection.countDocuments(filter),
  ]);

  return {
    requests,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalRequests / limit),
      totalRequests,
      limit,
    },
  };
};

// Admin: Update any donation request
export const updateAnyDonationRequest = async (
  requestId: string,
  payload: UpdateDonationRequestInput,
): Promise<boolean> => {
  if (!ObjectId.isValid(requestId)) return false;

  const collection = getDonationRequestsCollection();

  const result = await collection.updateOne(
    { _id: new ObjectId(requestId) },
    {
      $set: {
        ...payload,
        updatedAt: new Date(),
      },
    },
  );

  return result.matchedCount > 0;
};

// Admin: Delete any donation request
export const deleteAnyDonationRequest = async (
  requestId: string,
): Promise<boolean> => {
  if (!ObjectId.isValid(requestId)) return false;

  const collection = getDonationRequestsCollection();

  const result = await collection.deleteOne({
    _id: new ObjectId(requestId),
  });

  return result.deletedCount > 0;
};

// Admin & Volunteer: Update donation request status
export const updateAnyDonationRequestStatus = async (
  requestId: string,
  status: DonationRequestStatus,
): Promise<boolean> => {
  if (!ObjectId.isValid(requestId)) return false;

  const collection = getDonationRequestsCollection();

  const result = await collection.updateOne(
    { _id: new ObjectId(requestId) },
    {
      $set: {
        status,
        updatedAt: new Date(),
      },
    },
  );

  return result.matchedCount > 0;
};
