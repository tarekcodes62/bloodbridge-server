import { Db, MongoClient } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI;
const DATABASE_NAME = process.env.DATABASE_NAME;

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is missing in environment variables');
}

if (!DATABASE_NAME) {
  throw new Error('DATABASE_NAME is missing in environment variables');
}

const client = new MongoClient(MONGODB_URI);

let database: Db;

export const connectDB = async (): Promise<Db> => {
  if (database) {
    return database;
  }

  await client.connect();

  database = client.db(DATABASE_NAME);

  console.log('MongoDB connected successfully!');

  return database;
};

export const getDB = (): Db => {
  if (!database) {
    throw new Error('Database is not connected yet!');
  }

  return database;
};

export { client };
