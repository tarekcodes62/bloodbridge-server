import { Collection } from 'mongodb';
import { getDB } from '../../config/db.js';
import { UserDocument } from './user.types.js';

export const getUsersCollection = (): Collection<UserDocument> => {
  return getDB().collection<UserDocument>('user');
};
