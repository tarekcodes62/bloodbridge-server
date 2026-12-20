import { Request, Response } from 'express';
import { z } from 'zod';
import { generateChatbotResponse } from './chatbot.service.js';

const chatbotMessageSchema = z.object({
  message: z.string().trim().min(1).max(2000),
});

export const chatbotController = async (req: Request, res: Response) => {
  try {
    const validation = chatbotMessageSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid message (maximum 2000 characters).',
      });
    }

    const answer = await generateChatbotResponse(validation.data.message);

    return res.status(200).json({
      success: true,
      message: 'Chatbot response generated successfully.',
      data: { answer },
    });
  } catch (error) {
    console.error('Chatbot controller error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to generate a response. Please try again later.',
    });
  }
};
