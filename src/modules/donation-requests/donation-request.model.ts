import { Collection } from 'mongodb';
import { getDB } from '../../config/db.js';
import { DonationRequestDocument } from './donation-request.types.js';

export const getDonationRequestsCollection =
  (): Collection<DonationRequestDocument> => {
    return getDB().collection<DonationRequestDocument>('donationRequests');
  };
