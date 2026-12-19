import { ObjectId } from 'mongodb';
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
