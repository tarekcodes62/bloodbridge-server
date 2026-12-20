import { Request, Response } from 'express';
import { z } from 'zod';
import { createContactMessage } from './contact.service.js';

const contactMessageSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  subject: z.string().trim().min(3).max(150),
  message: z.string().trim().min(10).max(2000),
});

export const createContactMessageController = async (
  req: Request,
  res: Response,
) => {
  try {
    const validation = contactMessageSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid contact information.',
        errors: validation.error.issues,
      });
    }

    const newMessage = await createContactMessage(validation.data);

    return res.status(201).json({
      success: true,
      message: 'Your message has been sent successfully.',
      data: {
        id: newMessage._id,
      },
    });
  } catch (error) {
    console.error('Create contact message error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to send your message.',
    });
  }
};
