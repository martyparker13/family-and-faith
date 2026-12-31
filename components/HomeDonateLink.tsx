import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable } from 'react-native';

import { AppText } from '@/components/AppText';
import { useTranslation } from '@/i18n/context';
import { isNativeIapRuntime } from '@/lib/donations/runtime';
import { isStripeDonationsConfigured } from '@/lib/donations/stripe-env';
import { useTheme } from '@/lib/theme-context';

/** Unobtrusive Today-tab link to /donate — same gating as settings. */
export function HomeDonateLink() {
  const theme = useTheme();
  const { t } = useTranslation();

  if (!isNativeIapRuntime() || !isStripeDonationsConfigured()) {
    return null;
  }

  return (
    <Pressable
      onPress={() => router.push('/donate')}
      accessibilityRole="button"
      accessibilityLabel={t('today.supportAppLink')}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: theme.spacing.xs,
        marginTop: theme.spacing.sm,
        opacity: pressed ? 0.75 : 1,
      })}
    >
      <Ionicons name="heart-outline" size={16} color={theme.colors.goldDeep} />
      <AppText variant="small" semiBold color={theme.colors.goldDeep}>
        {t('today.supportAppLink')}
      </AppText>
    </Pressable>
  );
}