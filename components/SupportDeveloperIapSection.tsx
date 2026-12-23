import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, View } from 'react-native';
import {
  ErrorCode,
  finishTransaction,
  useIAP,
  type Product,
} from 'expo-iap';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { useTranslation } from '@/i18n/context';
import { TIP_PRODUCT_IDS, TIP_TIERS } from '@/lib/donations/config';
import { useTheme } from '@/lib/theme-context';

function priceLabel(product: Product | undefined, fallback: string): string {
  if (product?.displayPrice) return product.displayPrice;
  return fallback;
}

/** In-app tip jar (consumable IAP) — only mount on dev/production native builds. */
export function SupportDeveloperIapSection() {
  const theme = useTheme();
  const { t } = useTranslation();
  const [purchasePending, setPurchasePending] = useState(false);

  const {
    connected,
    products,
    fetchProducts,
    requestPurchase,
  } = useIAP({
    onPurchaseSuccess: async (purchase) => {
      try {
        await finishTransaction({ purchase, isConsumable: true });
        Alert.alert(
          t('alerts.tipThankYouTitle'),
          t('alerts.tipThankYouMessage')
        );
      } catch {
        Alert.alert(t('alerts.tipFailedTitle'), t('alerts.tipFailedMessage'));
      } finally {
        setPurchasePending(false);
      }
    },
    onPurchaseError: (error) => {
      setPurchasePending(false);
      if (error.code === ErrorCode.UserCancelled) return;
      if (error.code === ErrorCode.PurchaseInProgress) return;
      Alert.alert(t('alerts.tipFailedTitle'), t('alerts.tipFailedMessage'));
    },
  });

  useEffect(() => {
    if (!connected) return;
    void fetchProducts({ skus: [...TIP_PRODUCT_IDS], type: 'in-app' }).catch(() => {
      // Products missing until store setup — UI shows setup message below.
    });
  }, [connected, fetchProducts]);

  const productById = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of products ?? []) map.set(p.id, p);
    return map;
  }, [products]);

  const storeReady = connected && products.length > 0;
  const loading = connected && products.length === 0 && !purchasePending;

  const buy = async (productId: string) => {
    if (purchasePending) return;
    setPurchasePending(true);
    try {
      await requestPurchase({
        request: {
          apple: { sku: productId },
          google: { skus: [productId] },
        },
        type: 'in-app',
      });
    } catch {
      setPurchasePending(false);
      Alert.alert(t('alerts.tipFailedTitle'), t('alerts.tipFailedMessage'));
    }
  };

  return (
    <>
      {!storeReady ? (
        <Card>
          <AppText variant="small" color={theme.colors.textMuted}>
            {loading
              ? t('settings.supportDeveloper.loadingStore')
              : t('settings.supportDeveloper.storeNotReady')}
          </AppText>
        </Card>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
        {TIP_TIERS.map((tier) => {
          const product = productById.get(tier.productId);
          const label = priceLabel(product, t(tier.fallbackLabelKey));
          const disabled = !storeReady || purchasePending;
          return (
            <Pressable
              key={tier.id}
              disabled={disabled}
              onPress={() => buy(tier.productId)}
              accessibilityRole="button"
              accessibilityLabel={t('settings.supportDeveloper.tipA11y', { amount: label })}
              style={({ pressed }) => ({
                backgroundColor: disabled
                  ? theme.colors.surfaceAlt
                  : pressed
                    ? theme.colors.goldDeep
                    : theme.colors.gold,
                borderWidth: 1,
                borderColor: theme.colors.goldDeep,
                borderRadius: theme.radius.pill,
                paddingHorizontal: theme.spacing.lg,
                minHeight: theme.minTouch,
                justifyContent: 'center',
                opacity: disabled ? 0.6 : 1,
              })}
            >
              <AppText variant="small" semiBold scaled={false} color={theme.colors.onAccent}>
                {label}
              </AppText>
            </Pressable>
          );
        })}
        {purchasePending ? (
          <ActivityIndicator color={theme.colors.goldDeep} style={{ alignSelf: 'center' }} />
        ) : null}
      </View>
    </>
  );
}