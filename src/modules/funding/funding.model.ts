import { Collection } from 'mongodb';
import { getDB } from '../../config/db.js';
import { FundingDocument } from './funding.types.js';

export const getFundingCollection = (): Collection<FundingDocument> => {
  return getDB().collection<FundingDocument>('fundings');
};
