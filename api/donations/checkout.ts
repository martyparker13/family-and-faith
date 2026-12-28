import type { VercelRequest, VercelResponse } from '@vercel/node';
import type Stripe from 'stripe';

import {
  isDonationAmountCentsValid,
  isDonationMode,
  type DonationMode,
} from '../_lib/donation-limits';
import { getStripe, stripeApiVersion } from '../_lib/stripe';

type CheckoutBody = {
  amountCents?: number;
  mode?: DonationMode;
  currency?: string;
};

async function createCustomerEphemeral(stripe: ReturnType<typeof getStripe>) {
  const customer = await stripe.customers.create({
    metadata: { app: 'faith-and-family' },
  });
  const ephemeralKey = await stripe.ephemeralKeys.create(
    { customer: customer.id },
    { apiVersion: stripeApiVersion() }
  );
  return { customer, ephemeralKey };
}

function donationProductId(): string | undefined {
  const id = process.env.STRIPE_DONATION_PRODUCT_ID;
  return id && id.length > 0 ? id : undefined;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let stripe: ReturnType<typeof getStripe>;
  try {
    stripe = getStripe();
  } catch {
    return res.status(503).json({ error: 'Donations are not configured yet' });
  }

  const body = (req.body ?? {}) as CheckoutBody;
  const amountCents = body.amountCents;
  const mode = body.mode;
  const currency = (body.currency ?? 'usd').toLowerCase();

  if (typeof amountCents !== 'number' || !isDonationAmountCentsValid(amountCents)) {
    return res.status(400).json({ error: 'Invalid amount' });
  }
  if (!isDonationMode(mode)) {
    return res.status(400).json({ error: 'Invalid mode' });
  }
  if (currency !== 'usd') {
    return res.status(400).json({ error: 'Only USD is supported' });
  }

  try {
    const { customer, ephemeralKey } = await createCustomerEphemeral(stripe);

    if (mode === 'one_time') {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: amountCents,
        currency,
        customer: customer.id,
        automatic_payment_methods: { enabled: true },
        metadata: { app: 'faith-and-family', mode: 'one_time' },
      });

      if (!paymentIntent.client_secret) {
        return res.status(500).json({ error: 'Could not create payment' });
      }

      return res.status(200).json({
        clientSecret: paymentIntent.client_secret,
        customerId: customer.id,
        ephemeralKey: ephemeralKey.secret,
      });
    }

    const productRef = donationProductId();
    const priceData = productRef
      ? {
          currency,
          unit_amount: amountCents,
          recurring: { interval: 'month' as const },
          product: productRef,
        }
      : {
          currency,
          unit_amount: amountCents,
          recurring: { interval: 'month' as const },
          product_data: { name: 'Faith & Family monthly thank-you' },
        };

    const subscription = await stripe.subscriptions.create({
      customer: customer.id,
      items: [{ price_data: priceData as Stripe.SubscriptionCreateParams.Item.PriceData }],
      payment_behavior: 'default_incomplete',
      payment_settings: { save_default_payment_method: 'on_subscription' },
      expand: ['latest_invoice.payment_intent'],
      metadata: { app: 'faith-and-family', mode: 'monthly' },
    });

    const invoice = subscription.latest_invoice;
    let clientSecret: string | null = null;
    if (invoice && typeof invoice !== 'string') {
      const expanded = invoice as { payment_intent?: string | { client_secret?: string | null } };
      const paymentIntent = expanded.payment_intent;
      if (paymentIntent && typeof paymentIntent !== 'string') {
        clientSecret = paymentIntent.client_secret ?? null;
      }
    }

    if (!clientSecret) {
      return res.status(500).json({ error: 'Could not start subscription payment' });
    }

    return res.status(200).json({
      clientSecret,
      customerId: customer.id,
      ephemeralKey: ephemeralKey.secret,
    });
  } catch (err) {
    console.error('[donations/checkout]', err);
    return res.status(500).json({ error: 'Checkout failed' });
  }
}