import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { useTranslation } from '@/i18n/context';
import { EXTERNAL_DONATE_URL, SUPPORT_EMAIL } from '@/lib/donations/config';
import { isNativeIapRuntime } from '@/lib/donations/runtime';
import { isStripeDonationsConfigured } from '@/lib/donations/stripe-env';
import { useTheme } from '@/lib/theme-context';

function openEmail(t: (key: string) => string) {
  const subject = encodeURIComponent(t('settings.supportDeveloper.emailSubject'));
  void Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${subject}`);
}

/** Optional generosity — never gates app features. */
export function SupportDeveloperSection() {
  const theme = useTheme();
  const { t } = useTranslation();
  const nativeBuild = isNativeIapRuntime();
  const stripeReady = isStripeDonationsConfigured();

  return (
    <View style={{ gap: theme.spacing.md }}>
      <Card>
        <AppText variant="body" semiBold>
          {t('settings.supportDeveloper.title')}
        </AppText>
        <AppText variant="small" color={theme.colors.textMuted} style={{ marginTop: theme.spacing.sm }}>
          {t('settings.supportDeveloper.body')}
        </AppText>
        {nativeBuild && stripeReady ? (
          <AppButton
            label={t('settings.supportDeveloper.donateCta')}
            onPress={() => router.push('/donate')}
            style={{ marginTop: theme.spacing.lg }}
          />
        ) : (
          <AppText variant="small" color={theme.colors.textMuted} style={{ marginTop: theme.spacing.md }}>
            {nativeBuild
              ? t('settings.supportDeveloper.stripeNotReady')
              : t('settings.supportDeveloper.previewBuildHint')}
          </AppText>
        )}
      </Card>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md }}>
        <Pressable
          onPress={() => openEmail(t)}
          accessibilityRole="link"
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
        >
          <AppText variant="small" semiBold color={theme.colors.goldDeep}>
            {t('settings.supportDeveloper.emailLink')}
          </AppText>
        </Pressable>
        {EXTERNAL_DONATE_URL ? (
          <Pressable
            onPress={() => void Linking.openURL(EXTERNAL_DONATE_URL as string)}
            accessibilityRole="link"
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          >
            <AppText variant="small" semiBold color={theme.colors.goldDeep}>
              {t('settings.supportDeveloper.externalLink')}
            </AppText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}