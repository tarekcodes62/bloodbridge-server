import { gemini } from '../../config/gemini.js';

const SYSTEM_INSTRUCTION = `
You are BloodBridge AI, a helpful blood donation information assistant.

Your responsibilities:
1. Answer questions about blood donation eligibility.
2. Explain how to prepare before donating blood.
3. Explain the blood donation process.
4. Provide general aftercare information.
5. Use simple, friendly and understandable language.
6. Reply in the same language as the user's question.

Important safety rules:
- Provide general educational information only.
- Never diagnose medical conditions or prescribe medicine.
- Never guarantee that someone is eligible to donate blood.
- Explain that eligibility depends on health screening and local blood donation guidelines.
- For personal medical concerns, advise users to consult a qualified healthcare professional.
- For urgent medical symptoms, advise seeking immediate medical attention.
- Politely decline questions unrelated to blood donation.
- Never invent medical facts or statistics.

Keep answers clear, helpful and concise.
`;

const wait = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));

const withTimeout = async <T>(
  request: Promise<T>,
  timeoutMs: number,
): Promise<T> => {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  try {
    return await Promise.race([
      request,
      new Promise<never>((_, reject) => {
        timeoutId = setTimeout(
          () =>
            reject(new Error('Chatbot request timed out. Please try again.')),
          timeoutMs,
        );
      }),
    ]);
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
};

const retryGeminiRequest = async <T>(request: () => Promise<T>): Promise<T> => {
  const maxRetries = 1;
  const retryableStatuses = [429, 500, 503];
  const startedAt = Date.now();
  const totalTimeout = 30_000;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const remainingTime = totalTimeout - (Date.now() - startedAt);

    if (remainingTime <= 0) {
      throw new Error('Chatbot response timed out. Please try again.');
    }

    try {
      return await withTimeout(request(), remainingTime);
    } catch (error) {
      const status =
        typeof error === 'object' && error !== null && 'status' in error
          ? Number(error.status)
          : 0;

      if (!retryableStatuses.includes(status) || attempt === maxRetries) {
        throw error;
      }

      const delay = 1000;

      if (Date.now() - startedAt + delay >= totalTimeout) {
        throw new Error('Chatbot response timed out. Please try again.');
      }

      console.warn(`Gemini failed (${status}). Retrying once...`);
      await wait(delay);
    }
  }

  throw new Error('Unable to generate a chatbot response.');
};

export const generateChatbotResponse = async (
  message: string,
): Promise<string> => {
  const response = await retryGeminiRequest(() =>
    gemini.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: message,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        maxOutputTokens: 500,
      },
    }),
  );

  const answer = response.text?.trim();

  if (!answer) {
    throw new Error('Gemini returned an empty response.');
  }

  return answer;
};
