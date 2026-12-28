/**
 * Optional donations — public config only (no secrets).
 * Stripe Payment Sheet is the primary path; legacy store SKUs are deprecated.
 */

export const SUPPORT_EMAIL = 'contact@forgefaithmedia.com';

/** Optional hosted page (e.g. support.html); not used for in-app Stripe checkout. */
export const EXTERNAL_DONATE_URL: string | null = null;

export type DonationMode = 'one_time' | 'monthly';

/** @deprecated Consumable IAP tiers replaced by Stripe — kept for migration notes only. */
export type TipTierId = 'grateful' | 'generous' | 'blessing';

/** @deprecated Use DONATION_PRESET_AMOUNTS_USD in amounts.ts */
export type TipTierConfig = {
  id: TipTierId;
  productId: string;
  fallbackLabelKey: string;
};

/** @deprecated App Store / Play consumable SKUs — do not surface in UI */
export const TIP_TIERS: TipTierConfig[] = [
  {
    id: 'grateful',
    productId: 'com.c323.faithandfamily.tip.grateful',
    fallbackLabelKey: 'settings.supportDeveloper.tierGrateful',
  },
  {
    id: 'generous',
    productId: 'com.c323.faithandfamily.tip.generous',
    fallbackLabelKey: 'settings.supportDeveloper.tierGenerous',
  },
  {
    id: 'blessing',
    productId: 'com.c323.faithandfamily.tip.blessing',
    fallbackLabelKey: 'settings.supportDeveloper.tierBlessing',
  },
];

/** @deprecated */
export const TIP_PRODUCT_IDS = TIP_TIERS.map((t) => t.productId);

export const DONATION_MERCHANT_DISPLAY_NAME = 'Faith & Family';