import { ObjectId } from 'mongodb';

export interface FundingDocument {
  _id: ObjectId;

  userId: ObjectId;
  userName: string;
  userEmail: string;

  amount: number;
  paymentId: string;
  transactionId: string;

  createdAt: Date;
  updatedAt: Date;
}
