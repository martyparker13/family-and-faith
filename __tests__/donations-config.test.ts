import {
  DONATION_PRESET_AMOUNTS_USD,
  isDonationAmountCentsValid,
} from '@/lib/donations/amounts';
import {
  DONATION_MERCHANT_DISPLAY_NAME,
  SUPPORT_EMAIL,
  TIP_PRODUCT_IDS,
} from '@/lib/donations/config';
import {
  getDonationsApiBaseUrl,
  getStripePublishableKey,
  isStripeDonationsConfigured,
} from '@/lib/donations/stripe-env';

describe('donations config', () => {
  const originalPublishable = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  const originalApi = process.env.EXPO_PUBLIC_DONATIONS_API_URL;

  afterEach(() => {
    process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY = originalPublishable;
    process.env.EXPO_PUBLIC_DONATIONS_API_URL = originalApi;
  });

  it('uses official support contact email', () => {
    expect(SUPPORT_EMAIL).toBe('contact@colossians323.co');
  });

  it('keeps deprecated IAP SKUs unique', () => {
    expect(new Set(TIP_PRODUCT_IDS).size).toBe(TIP_PRODUCT_IDS.length);
  });

  it('uses faith-friendly merchant display name', () => {
    expect(DONATION_MERCHANT_DISPLAY_NAME).toBe('Faith & Family');
  });

  it('validates cents on server-aligned bounds', () => {
    expect(isDonationAmountCentsValid(100)).toBe(true);
    expect(isDonationAmountCentsValid(99)).toBe(false);
    expect(isDonationAmountCentsValid(99900)).toBe(true);
  });

  it('detects stripe configuration from public env', () => {
    delete process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    delete process.env.EXPO_PUBLIC_DONATIONS_API_URL;
    expect(isStripeDonationsConfigured()).toBe(false);

    process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY = 'pk_test_x';
    process.env.EXPO_PUBLIC_DONATIONS_API_URL = 'https://example.com/';
    expect(getStripePublishableKey()).toBe('pk_test_x');
    expect(getDonationsApiBaseUrl()).toBe('https://example.com');
    expect(isStripeDonationsConfigured()).toBe(true);
  });

  it('exposes presets for UI tests', () => {
    expect(DONATION_PRESET_AMOUNTS_USD.length).toBeGreaterThan(2);
  });
});