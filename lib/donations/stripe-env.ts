/** Public Stripe publishable key — safe in the client bundle (EAS secret / env). */
export function getStripePublishableKey(): string | undefined {
  const key = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  return key && key.length > 0 ? key : undefined;
}

/** HTTPS base for Vercel donation API, e.g. https://faith-and-faith-donations.vercel.app */
export function getDonationsApiBaseUrl(): string | undefined {
  const url = process.env.EXPO_PUBLIC_DONATIONS_API_URL;
  if (!url) return undefined;
  return url.replace(/\/$/, '');
}

export function isStripeDonationsConfigured(): boolean {
  return Boolean(getStripePublishableKey() && getDonationsApiBaseUrl());
}