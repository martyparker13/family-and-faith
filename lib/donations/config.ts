/**
 * Optional tip / donation product IDs — must match App Store Connect and Google Play.
 * No secrets here; only public store SKU identifiers.
 */

export const SUPPORT_EMAIL = 'contact@forgefaithmedia.com';

/** Set when Marty has a Ko-fi (or similar) page; leave null until IAP is live or legal approves external link. */
export const EXTERNAL_DONATE_URL: string | null = null;

export type TipTierId = 'grateful' | 'generous' | 'blessing';

export type TipTierConfig = {
  id: TipTierId;
  /** Same SKU on both stores (recommended for simplicity). */
  productId: string;
  /** i18n key under settings.supportDeveloper.* for short label when store price is unavailable. */
  fallbackLabelKey: string;
};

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

export const TIP_PRODUCT_IDS = TIP_TIERS.map((t) => t.productId);