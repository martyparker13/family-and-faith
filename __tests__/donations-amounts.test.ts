import {
  dollarsToCents,
  DONATION_PRESET_AMOUNTS_USD,
  formatUsdDisplay,
  isDonationAmountUsdValid,
  parseDonationDollarsInput,
  resolveSelectedDonationCents,
} from '@/lib/donations/amounts';

describe('donations amounts', () => {
  it('exposes signal-style preset amounts', () => {
    expect(DONATION_PRESET_AMOUNTS_USD).toEqual([3, 5, 10, 20, 50]);
  });

  it('parses dollar input', () => {
    expect(parseDonationDollarsInput('$12.50')).toBe(12.5);
    expect(parseDonationDollarsInput('1')).toBe(1);
    expect(parseDonationDollarsInput('')).toBeNull();
    expect(parseDonationDollarsInput('12.345')).toBeNull();
  });

  it('validates USD bounds', () => {
    expect(isDonationAmountUsdValid(1)).toBe(true);
    expect(isDonationAmountUsdValid(0.5)).toBe(false);
    expect(isDonationAmountUsdValid(1000)).toBe(false);
  });

  it('converts to cents for checkout', () => {
    expect(dollarsToCents(10.5)).toBe(1050);
  });

  it('resolves preset vs custom', () => {
    expect(resolveSelectedDonationCents(5, '')).toBe(500);
    expect(resolveSelectedDonationCents(null, '7')).toBe(700);
    expect(resolveSelectedDonationCents(null, '0')).toBeNull();
  });

  it('formats USD for display', () => {
    expect(formatUsdDisplay(5)).toBe('$5');
    expect(formatUsdDisplay(5.5)).toBe('$5.50');
  });
});