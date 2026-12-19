import { Document, ObjectId } from 'mongodb';

export type UserRole = 'admin' | 'donor' | 'volunteer';

export type UserStatus = 'active' | 'blocked';

export type BloodGroup =
  | 'A+'
  | 'A-'
  | 'B+'
  | 'B-'
  | 'AB+'
  | 'AB-'
  | 'O+'
  | 'O-';

export interface UserDocument extends Document {
  _id: ObjectId;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;

  role: UserRole;
  status: UserStatus;

  bloodGroup: BloodGroup;
  district: string;
  upazila: string;

  createdAt: Date;
  updatedAt: Date;
}
