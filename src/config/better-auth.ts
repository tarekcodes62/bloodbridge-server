import { betterAuth } from 'better-auth';
import { mongodbAdapter } from '@better-auth/mongo-adapter';
import { getDB } from './db.js';

export const createAuth = () => {
  return betterAuth({
    database: mongodbAdapter(getDB()),

    baseURL: process.env.BETTER_AUTH_URL,

    secret: process.env.BETTER_AUTH_SECRET,

    trustedOrigins: [process.env.CLIENT_URL!],

    emailAndPassword: {
      enabled: true,
    },

    user: {
      additionalFields: {
        role: {
          type: 'string',
          required: false,
          defaultValue: 'donor',
          input: false,
        },

        status: {
          type: 'string',
          required: false,
          defaultValue: 'active',
          input: false,
        },

        bloodGroup: {
          type: 'string',
          required: true,
        },

        district: {
          type: 'string',
          required: true,
        },

        upazila: {
          type: 'string',
          required: true,
        },
      },
    },
  });
};
