import {
  SUPPORT_EMAIL,
  TIP_PRODUCT_IDS,
  TIP_TIERS,
} from '@/lib/donations/config';

describe('donations config', () => {
  it('uses unique product IDs aligned with bundle id namespace', () => {
    expect(new Set(TIP_PRODUCT_IDS).size).toBe(TIP_TIERS.length);
    for (const id of TIP_PRODUCT_IDS) {
      expect(id).toMatch(/^com\.c323\.faithandfamily\.tip\./);
    }
  });

  it('uses forge faith support email', () => {
    expect(SUPPORT_EMAIL).toBe('contact@forgefaithmedia.com');
  });
});