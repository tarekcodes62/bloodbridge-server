import { ObjectId, Filter } from 'mongodb';
import { getDB } from '../../config/db.js';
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

type StatisticsPeriod = 'daily' | 'weekly' | 'monthly';

export const getDonationRequestStatistics = async (
  period: StatisticsPeriod,
) => {
  const now = new Date();
  const startDate = new Date(now);

  let unit: 'day' | 'week' | 'month';
  let totalBuckets: number;

  if (period === 'daily') {
    unit = 'day';
    totalBuckets = 7;

    startDate.setUTCHours(0, 0, 0, 0);
    startDate.setUTCDate(startDate.getUTCDate() - 6);
  } else if (period === 'weekly') {
    unit = 'week';
    totalBuckets = 4;

    const day = startDate.getUTCDay();
    const daysSinceMonday = (day + 6) % 7;

    startDate.setUTCDate(startDate.getUTCDate() - daysSinceMonday);
    startDate.setUTCHours(0, 0, 0, 0);
    startDate.setUTCDate(startDate.getUTCDate() - 21);
  } else {
    unit = 'month';
    totalBuckets = 6;

    startDate.setUTCDate(1);
    startDate.setUTCHours(0, 0, 0, 0);
    startDate.setUTCMonth(startDate.getUTCMonth() - 5);
  }

  const dateTrunc: {
    date: string;
    unit: 'day' | 'week' | 'month';
    startOfWeek?: 'monday';
  } = {
    date: '$createdAt',
    unit,
  };

  if (period === 'weekly') {
    dateTrunc.startOfWeek = 'monday';
  }

  const requests = await getDB()
    .collection('donationRequests')
    .aggregate<{
      _id: Date | null;
      count: number;
    }>([
      {
        $match: {
          createdAt: {
            $gte: startDate,
            $lte: now,
          },
        },
      },
      {
        $group: {
          _id: {
            $dateTrunc: dateTrunc,
          },
          count: { $sum: 1 },
        },
      },
      {
        $match: {
          _id: { $type: 'date' },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ])
    .toArray();

  const result = [];

  for (let i = 0; i < totalBuckets; i++) {
    const bucketDate = new Date(startDate);

    if (period === 'daily') {
      bucketDate.setUTCDate(bucketDate.getUTCDate() + i);
    } else if (period === 'weekly') {
      bucketDate.setUTCDate(bucketDate.getUTCDate() + i * 7);
    } else {
      bucketDate.setUTCMonth(bucketDate.getUTCMonth() + i);
    }

    const matchingRequest = requests.find(
      request =>
        request._id instanceof Date &&
        request._id.getTime() === bucketDate.getTime(),
    );

    let label: string;

    if (period === 'daily') {
      label = bucketDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      });
    } else if (period === 'weekly') {
      label = `Week ${i + 1}`;
    } else {
      label = bucketDate.toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      });
    }

    result.push({
      label,
      requests: matchingRequest?.count ?? 0,
    });
  }

  return result;
};
