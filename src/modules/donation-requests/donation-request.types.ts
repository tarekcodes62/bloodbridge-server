import { ObjectId } from 'mongodb';

export type DonationRequestStatus =
  | 'pending'
  | 'inprogress'
  | 'done'
  | 'canceled';

export interface DonationRequestDocument {
  _id: ObjectId;

  // Requester information
  requesterId: ObjectId;
  requesterName: string;
  requesterEmail: string;

  // Recipient information
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;

  // Hospital information
  hospitalName: string;
  fullAddress: string;

  // Donation information
  bloodGroup: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

  donationDate: string;
  donationTime: string;
  requestMessage: string;

  // Donation status
  status: DonationRequestStatus;

  // Donor information
  donorId?: ObjectId | null;
  donorName?: string | null;
  donorEmail?: string | null;

  createdAt: Date;
  updatedAt: Date;
}
