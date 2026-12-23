import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import React from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { SupportDeveloperIapSection } from '@/components/SupportDeveloperIapSection';
import { useTranslation } from '@/i18n/context';
import { EXTERNAL_DONATE_URL, SUPPORT_EMAIL } from '@/lib/donations/config';
import { isNativeIapRuntime } from '@/lib/donations/runtime';
import { useTheme } from '@/lib/theme-context';

function openEmail(t: (key: string) => string) {
  const subject = encodeURIComponent(t('settings.supportDeveloper.emailSubject'));
  void Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${subject}`);
}

function openExternalDonate() {
  if (!EXTERNAL_DONATE_URL) return;
  void WebBrowser.openBrowserAsync(EXTERNAL_DONATE_URL);
}

/** Optional generosity — never gates app features. */
export function SupportDeveloperSection() {
  const theme = useTheme();
  const { t } = useTranslation();
  const iapRuntime = isNativeIapRuntime();

  return (
    <View style={{ gap: theme.spacing.md }}>
      <Card>
        <AppText variant="body" semiBold>
          {t('settings.supportDeveloper.title')}
        </AppText>
        <AppText variant="small" color={theme.colors.textMuted} style={{ marginTop: theme.spacing.sm }}>
          {t('settings.supportDeveloper.body')}
        </AppText>
      </Card>

      {iapRuntime ? <SupportDeveloperIapSection /> : (
        <Card>
          <AppText variant="small" color={theme.colors.textMuted}>
            {t('settings.supportDeveloper.previewBuildHint')}
          </AppText>
        </Card>
      )}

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
            onPress={openExternalDonate}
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