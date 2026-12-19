import { Request, Response } from 'express';
import Stripe from 'stripe';
import { ObjectId } from 'mongodb';
import { stripe } from '../../config/stripe.js';
import { getUserById } from '../users/user.service.js';
import { createFundingRecord } from '../funding/funding.service.js';

export const stripeWebhookController = async (req: Request, res: Response) => {
  const signature = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    return res.status(500).json({
      success: false,
      message: 'Stripe webhook is not configured.',
    });
  }

  if (!signature || typeof signature !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Missing Stripe signature.',
    });
  }

  let event: Stripe.Event;

  // Verify Stripe webhook signature
  try {
    event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);
  } catch (error) {
    console.error('Webhook signature verification failed:', error);

    return res.status(400).json({
      success: false,
      message: 'Invalid webhook signature.',
    });
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;

      // Only save successfully paid payments
      if (session.payment_status !== 'paid') {
        return res.status(200).json({
          received: true,
          message: 'Payment is not completed yet.',
        });
      }

      const userId = session.metadata?.userId;
      const amountTotal = session.amount_total;

      if (
        !userId ||
        !ObjectId.isValid(userId) ||
        !amountTotal ||
        amountTotal <= 0
      ) {
        console.error('Invalid funding session metadata:', session.id);

        return res.status(200).json({
          received: true,
          message: 'Invalid session metadata.',
        });
      }

      const user = await getUserById(userId);

      if (!user) {
        console.error('Funding user not found:', userId);

        return res.status(200).json({
          received: true,
          message: 'User not found.',
        });
      }

      const transactionId =
        typeof session.payment_intent === 'string'
          ? session.payment_intent
          : session.payment_intent?.id;

      if (!transactionId) {
        return res.status(200).json({
          received: true,
          message: 'Payment transaction ID not found.',
        });
      }

      await createFundingRecord({
        userId: user._id,
        userName: user.name,
        userEmail: user.email,
        amount: amountTotal / 100,
        paymentId: session.id,
        transactionId,
      });
    }

    return res.status(200).json({
      received: true,
    });
  } catch (error) {
    console.error('Stripe webhook processing error:', error);

    return res.status(500).json({
      success: false,
      message: 'Webhook processing failed.',
    });
  }
};
