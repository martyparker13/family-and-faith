/** Server-side mirrors lib/donations/amounts.ts — keep in sync. */

export const MIN_DONATION_CENTS = 100;
export const MAX_DONATION_CENTS = 99900;

export type DonationMode = 'one_time' | 'monthly';

export function isDonationAmountCentsValid(cents: number): boolean {
  return (
    Number.isInteger(cents) &&
    cents >= MIN_DONATION_CENTS &&
    cents <= MAX_DONATION_CENTS
  );
}

export function isDonationMode(value: unknown): value is DonationMode {
  return value === 'one_time' || value === 'monthly';
}