import { ObjectId } from 'mongodb';
import { getFundingCollection } from './funding.model.js';
import { FundingDocument } from './funding.types.js';

// Get all funding records with pagination
export const getAllFundings = async (page = 1, limit = 10) => {
  const collection = getFundingCollection();
  const skip = (page - 1) * limit;

  const [fundings, totalFundings] = await Promise.all([
    collection.find().sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),

    collection.countDocuments(),
  ]);

  return {
    fundings,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalFundings / limit),
      totalFundings,
      limit,
    },
  };
};

// Get total funding amount
export const getTotalFunding = async (): Promise<number> => {
  const collection = getFundingCollection();

  const result = await collection
    .aggregate<{ total: number }>([
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
        },
      },
    ])
    .toArray();

  return result[0]?.total ?? 0;
};

// Create a funding record after verified Stripe payment
export const createFundingRecord = async (
  payload: Omit<FundingDocument, '_id' | 'createdAt' | 'updatedAt'>,
): Promise<FundingDocument> => {
  const collection = getFundingCollection();

  const newFunding: FundingDocument = {
    ...payload,
    _id: new ObjectId(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  try {
    await collection.insertOne(newFunding);
    return newFunding;
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000
    ) {
      const existingFunding = await collection.findOne({
        paymentId: payload.paymentId,
      });

      if (existingFunding) {
        return existingFunding;
      }
    }

    throw error;
  }
};
