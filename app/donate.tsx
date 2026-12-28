import { StripeProvider, useStripe } from '@stripe/stripe-react-native';
import { router } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  TextInput,
  View,
} from 'react-native';

import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { useTranslation } from '@/i18n/context';
import { createDonationCheckout } from '@/lib/donations/api';
import {
  DONATION_PRESET_AMOUNTS_USD,
  formatUsdDisplay,
  resolveSelectedDonationCents,
} from '@/lib/donations/amounts';
import type { DonationMode } from '@/lib/donations/config';
import { DONATION_MERCHANT_DISPLAY_NAME } from '@/lib/donations/config';
import { isNativeIapRuntime } from '@/lib/donations/runtime';
import { getStripePublishableKey, isStripeDonationsConfigured } from '@/lib/donations/stripe-env';
import { useTheme } from '@/lib/theme-context';

function DonateUnavailable({ reason }: { reason: 'expo_go' | 'not_configured' }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const key =
    reason === 'expo_go' ? 'donate.unavailableExpoGo' : 'donate.unavailableNotConfigured';

  return (
    <Screen>
      <Card>
        <AppText variant="body">{t(key)}</AppText>
        <AppButton
          label={t('donate.backToSettings')}
          onPress={() => router.back()}
          variant="secondary"
          style={{ marginTop: theme.spacing.lg }}
        />
      </Card>
    </Screen>
  );
}

function ModeToggle({
  mode,
  onChange,
}: {
  mode: DonationMode;
  onChange: (m: DonationMode) => void;
}) {
  const theme = useTheme();
  const { t } = useTranslation();
  const options: { value: DonationMode; label: string }[] = [
    { value: 'one_time', label: t('donate.modeOneTime') },
    { value: 'monthly', label: t('donate.modeMonthly') },
  ];

  return (
    <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
      {options.map((opt) => {
        const selected = mode === opt.value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            style={({ pressed }) => ({
              flex: 1,
              minHeight: theme.minTouch,
              borderRadius: theme.radius.md,
              borderWidth: 1,
              borderColor: selected ? theme.colors.goldDeep : theme.colors.border,
              backgroundColor: selected
                ? theme.colors.gold
                : pressed
                  ? theme.colors.surfaceAlt
                  : theme.colors.surface,
              justifyContent: 'center',
              alignItems: 'center',
              paddingHorizontal: theme.spacing.md,
            })}
          >
            <AppText variant="small" semiBold color={selected ? theme.colors.onAccent : theme.colors.text}>
              {opt.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

function DonateForm() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [mode, setMode] = useState<DonationMode>('one_time');
  const [selectedPresetUsd, setSelectedPresetUsd] = useState<number | null>(5);
  const [customAmount, setCustomAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const amountCents = useMemo(
    () => resolveSelectedDonationCents(selectedPresetUsd, customAmount),
    [selectedPresetUsd, customAmount]
  );

  const summaryLabel = useMemo(() => {
    if (amountCents == null) return null;
    return formatUsdDisplay(amountCents / 100);
  }, [amountCents]);

  const selectPreset = (usd: number) => {
    setSelectedPresetUsd(usd);
    setCustomAmount('');
  };

  const onCustomChange = (text: string) => {
    setCustomAmount(text);
    if (text.trim().length > 0) setSelectedPresetUsd(null);
  };

  const continueToPayment = useCallback(async () => {
    if (amountCents == null) {
      Alert.alert(t('donate.invalidAmountTitle'), t('donate.invalidAmountMessage'));
      return;
    }
    setLoading(true);
    try {
      const checkout = await createDonationCheckout({ amountCents, mode });
      const { error: initError } = await initPaymentSheet({
        merchantDisplayName: DONATION_MERCHANT_DISPLAY_NAME,
        paymentIntentClientSecret: checkout.clientSecret,
        customerId: checkout.customerId,
        customerEphemeralKeySecret: checkout.ephemeralKey,
        allowsDelayedPaymentMethods: false,
        applePay:
          Platform.OS === 'ios'
            ? { merchantCountryCode: 'US' }
            : undefined,
        googlePay:
          Platform.OS === 'android'
            ? { merchantCountryCode: 'US', testEnv: __DEV__ }
            : undefined,
      });
      if (initError) {
        throw new Error(initError.message);
      }
      const { error: presentError } = await presentPaymentSheet();
      if (presentError) {
        if (presentError.code === 'Canceled') return;
        throw new Error(presentError.message);
      }
      Alert.alert(t('alerts.tipThankYouTitle'), t('alerts.tipThankYouMessage'), [
        { text: t('common.done'), onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert(t('alerts.tipFailedTitle'), t('alerts.tipFailedMessage'));
    } finally {
      setLoading(false);
    }
  }, [
    amountCents,
    initPaymentSheet,
    mode,
    presentPaymentSheet,
    t,
  ]);

  return (
    <Screen>
      <View style={{ gap: theme.spacing.lg }}>
        <Card>
          <AppText variant="body" semiBold>
            {t('donate.introTitle')}
          </AppText>
          <AppText variant="small" color={theme.colors.textMuted} style={{ marginTop: theme.spacing.sm }}>
            {t('donate.introBody')}
          </AppText>
        </Card>

        <View style={{ gap: theme.spacing.sm }}>
          <AppText variant="small" semiBold color={theme.colors.textMuted}>
            {t('donate.chooseAmount')}
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            {DONATION_PRESET_AMOUNTS_USD.map((usd) => {
              const selected = selectedPresetUsd === usd && !customAmount.trim();
              return (
                <Pressable
                  key={usd}
                  onPress={() => selectPreset(usd)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={({ pressed }) => ({
                    borderRadius: theme.radius.pill,
                    borderWidth: 1,
                    borderColor: theme.colors.goldDeep,
                    backgroundColor: selected
                      ? theme.colors.gold
                      : pressed
                        ? theme.colors.surfaceAlt
                        : theme.colors.surface,
                    paddingHorizontal: theme.spacing.lg,
                    minHeight: theme.minTouch,
                    justifyContent: 'center',
                  })}
                >
                  <AppText
                    variant="small"
                    semiBold
                    color={selected ? theme.colors.onAccent : theme.colors.text}
                  >
                    {formatUsdDisplay(usd)}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
          <TextInput
            value={customAmount}
            onChangeText={onCustomChange}
            placeholder={t('donate.customPlaceholder')}
            keyboardType="decimal-pad"
            accessibilityLabel={t('donate.customA11y')}
            style={{
              borderWidth: 1,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.md,
              paddingHorizontal: theme.spacing.md,
              minHeight: theme.minTouch,
              fontFamily: theme.fonts.sans,
              fontSize: 16,
              color: theme.colors.text,
              backgroundColor: theme.colors.surface,
            }}
            placeholderTextColor={theme.colors.textMuted}
          />
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <AppText variant="small" semiBold color={theme.colors.textMuted}>
            {t('donate.frequency')}
          </AppText>
          <ModeToggle mode={mode} onChange={setMode} />
          {mode === 'monthly' ? (
            <AppText variant="small" color={theme.colors.textMuted}>
              {t('donate.monthlyNote')}
            </AppText>
          ) : null}
        </View>

        {summaryLabel ? (
          <AppText variant="small" color={theme.colors.textMuted}>
            {t('donate.summary', {
              amount: summaryLabel,
              frequency:
                mode === 'monthly' ? t('donate.modeMonthly').toLowerCase() : t('donate.modeOneTime').toLowerCase(),
            })}
          </AppText>
        ) : null}

        <AppButton
          label={t('donate.continue')}
          onPress={() => void continueToPayment()}
          loading={loading}
          disabled={amountCents == null}
        />

        <AppText variant="small" color={theme.colors.textMuted}>
          {t('donate.paymentMethodsNote')}
        </AppText>
      </View>
    </Screen>
  );
}

/** Signal-style optional gift — Stripe Payment Sheet; no feature unlocks. */
export default function DonateScreen() {
  const publishableKey = getStripePublishableKey();

  if (!isNativeIapRuntime()) {
    return <DonateUnavailable reason="expo_go" />;
  }

  if (!isStripeDonationsConfigured() || !publishableKey) {
    return <DonateUnavailable reason="not_configured" />;
  }

  return (
    <StripeProvider publishableKey={publishableKey} merchantIdentifier="merchant.com.C323.faithandfamily">
      <DonateForm />
    </StripeProvider>
  );
}