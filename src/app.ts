import express from 'express';
import cors from 'cors';
import { toNodeHandler } from 'better-auth/node';
import { createAuth } from './config/better-auth.js';
import userRoutes from './modules/users/user.routes.js';
import adminUserRoutes from './modules/users/user.admin.routes.js';
import donationRequestRoutes from './modules/donation-requests/donation-request.routes.js';
import adminDonationRequestRoutes from './modules/donation-requests/donation-request.admin.routes.js';
import { stripeWebhookController } from './modules/payments/payment.controller.js';
import paymentRoutes from './modules/payments/payment.routes.js';
import fundingRoutes from './modules/funding/funding.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import contactRoutes from './modules/contact/contact.routes.js';
import userSearchRoutes from './modules/users/user.search.routes.js';
import chatbotRoutes from './modules/chatbot/chatbot.routes.js';
import { connectDB } from './config/db.js';
import publicRoutes from './modules/public/public.routes.js';

const app = express();

// Connect MongoDB before initializing Better Auth
await connectDB();

const auth = createAuth();

// CORS
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  }),
);

// Better Auth handler must come before body parsers
app.all(/^\/api\/auth\/.*/, toNodeHandler(auth));

// Stripe webhook endpoint must come before body parsers
app.post(
  '/api/stripe/webhook',
  express.raw({ type: 'application/json' }),
  stripeWebhookController,
);

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/public', publicRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin/users', adminUserRoutes);
app.use('/api/donation-requests', donationRequestRoutes);
app.use('/api/admin/donation-requests', adminDonationRequestRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/funding', fundingRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/search', userSearchRoutes);
app.use('/api/chatbot', chatbotRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'BloodBridge API is running!',
  });
});

export default app;
