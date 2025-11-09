'use server';
/**
 * @fileOverview A flow for sending SMS messages.
 * This is a placeholder for a real SMS provider integration.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SmsInputSchema = z.object({
  to: z.string().describe('The phone number to send the SMS to.'),
  message: z.string().describe('The content of the SMS message.'),
});

export async function sendSms(to: string, message: string): Promise<void> {
  console.log(`--- SIMULATING SENDING SMS ---`);
  console.log(`To: ${to}`);
  console.log(`Message: ${message}`);
  console.log(`-----------------------------`);
  // In a real application, you would integrate with an SMS provider like Twilio here.
  // Example:
  // const twilio = require('twilio');
  // const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  // await client.messages.create({
  //   body: message,
  //   from: process.env.TWILIO_PHONE_NUMBER,
  //   to: to
  // });
  return Promise.resolve();
}

// We define a flow even though we are calling the function directly
// so that it could be instrumented or observed by Genkit if needed.
ai.defineFlow(
  {
    name: 'sendSmsFlow',
    inputSchema: SmsInputSchema,
    outputSchema: z.void(),
  },
  async ({ to, message }) => {
    await sendSms(to, message);
  }
);
