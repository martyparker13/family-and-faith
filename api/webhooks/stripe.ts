import type { VercelRequest, VercelResponse } from '@vercel/node';
import Stripe from 'stripe';

import { getStripe } from '../_lib/stripe';

export const config = {
  api: {
    bodyParser: false,
  },
};

async function readRawBody(req: VercelRequest): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).send('Method not allowed');
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return res.status(503).send('Webhook not configured');
  }

  let stripe: Stripe;
  try {
    stripe = getStripe();
  } catch {
    return res.status(503).send('Stripe not configured');
  }

  const signature = req.headers['stripe-signature'];
  if (!signature || typeof signature !== 'string') {
    return res.status(400).send('Missing signature');
  }

  let event: Stripe.Event;
  try {
    const rawBody = await readRawBody(req);
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error('[webhooks/stripe] signature', err);
    return res.status(400).send('Invalid signature');
  }

  switch (event.type) {
    case 'payment_intent.succeeded':
    case 'invoice.paid':
    case 'customer.subscription.deleted':
      // MVP: acknowledge only — no entitlements in-app.
      break;
    default:
      break;
  }

  return res.status(200).json({ received: true });
}