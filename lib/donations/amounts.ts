import type { DonationMode } from '@/lib/donations/config';

/** Preset thank-you amounts in USD (display + quick select). */
export const DONATION_PRESET_AMOUNTS_USD = [3, 5, 10, 20, 50] as const;

export const MIN_DONATION_USD = 1;
export const MAX_DONATION_USD = 999;

export const MIN_DONATION_CENTS = MIN_DONATION_USD * 100;
export const MAX_DONATION_CENTS = MAX_DONATION_USD * 100;

export function dollarsToCents(dollars: number): number {
  return Math.round(dollars * 100);
}

export function centsToDollars(cents: number): number {
  return cents / 100;
}

/** Parse a user-entered dollar amount (allows "$10.50" or "10.5"). */
export function parseDonationDollarsInput(raw: string): number | null {
  const trimmed = raw.trim().replace(/^\$/, '').replace(/,/g, '');
  if (!trimmed) return null;
  if (!/^\d+(\.\d{0,2})?$/.test(trimmed)) return null;
  const dollars = Number.parseFloat(trimmed);
  if (!Number.isFinite(dollars)) return null;
  return dollars;
}

export function isDonationAmountUsdValid(dollars: number): boolean {
  return dollars >= MIN_DONATION_USD && dollars <= MAX_DONATION_USD;
}

export function isDonationAmountCentsValid(cents: number): boolean {
  return (
    Number.isInteger(cents) &&
    cents >= MIN_DONATION_CENTS &&
    cents <= MAX_DONATION_CENTS
  );
}

export function formatUsdDisplay(dollars: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: dollars % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(dollars);
}

export function resolveSelectedDonationCents(
  selectedPresetUsd: number | null,
  customInput: string
): number | null {
  if (selectedPresetUsd != null) {
    const cents = dollarsToCents(selectedPresetUsd);
    return isDonationAmountCentsValid(cents) ? cents : null;
  }
  const parsed = parseDonationDollarsInput(customInput);
  if (parsed == null || !isDonationAmountUsdValid(parsed)) return null;
  const cents = dollarsToCents(parsed);
  return isDonationAmountCentsValid(cents) ? cents : null;
}

export type DonationCheckoutRequest = {
  amountCents: number;
  mode: DonationMode;
  currency?: string;
};