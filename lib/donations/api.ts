import type { DonationCheckoutRequest } from '@/lib/donations/amounts';
import { getDonationsApiBaseUrl } from '@/lib/donations/stripe-env';

export type DonationCheckoutResponse = {
  clientSecret: string;
  customerId: string;
  ephemeralKey: string;
};

export class DonationApiError extends Error {
  constructor(
    message: string,
    readonly status?: number
  ) {
    super(message);
    this.name = 'DonationApiError';
  }
}

export async function createDonationCheckout(
  body: DonationCheckoutRequest
): Promise<DonationCheckoutResponse> {
  const base = getDonationsApiBaseUrl();
  if (!base) {
    throw new DonationApiError('Donations API URL is not configured');
  }

  const response = await fetch(`${base}/api/donations/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amountCents: body.amountCents,
      mode: body.mode,
      currency: body.currency ?? 'usd',
    }),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
    clientSecret?: string;
    customerId?: string;
    ephemeralKey?: string;
  };

  if (!response.ok) {
    throw new DonationApiError(
      payload.error ?? 'Could not start checkout',
      response.status
    );
  }

  if (!payload.clientSecret || !payload.customerId || !payload.ephemeralKey) {
    throw new DonationApiError('Invalid checkout response from server');
  }

  return {
    clientSecret: payload.clientSecret,
    customerId: payload.customerId,
    ephemeralKey: payload.ephemeralKey,
  };
}