import { Collection } from 'mongodb';
import { getDB } from '../../config/db.js';
import { ContactMessageDocument } from './contact.types.js';

export const getContactMessagesCollection =
  (): Collection<ContactMessageDocument> => {
    return getDB().collection<ContactMessageDocument>('contactMessages');
  };
