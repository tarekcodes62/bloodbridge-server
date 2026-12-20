import { ObjectId } from 'mongodb';
import { getContactMessagesCollection } from './contact.model.js';
import { ContactMessageDocument } from './contact.types.js';

export type CreateContactMessageInput = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export const createContactMessage = async (
  payload: CreateContactMessageInput,
): Promise<ContactMessageDocument> => {
  const collection = getContactMessagesCollection();

  const newMessage: ContactMessageDocument = {
    _id: new ObjectId(),
    ...payload,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  await collection.insertOne(newMessage);

  return newMessage;
};
