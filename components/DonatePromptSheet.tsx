import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { useTranslation } from '@/i18n/context';
import { useTheme } from '@/lib/theme-context';

interface DonatePromptSheetProps {
  visible: boolean;
  onDismiss: () => void;
  onDonate: () => void;
}

/** Slide-up sheet inviting optional support — dismissible, never blocks app use. */
export function DonatePromptSheet({ visible, onDismiss, onDonate }: DonatePromptSheetProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onDismiss}>
      <Pressable
        onPress={onDismiss}
        accessibilityRole="button"
        accessibilityLabel={t('today.donatePrompt.dismiss')}
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.45)',
          justifyContent: 'flex-end',
        }}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={{
            backgroundColor: theme.colors.background,
            borderTopLeftRadius: theme.radius.lg,
            borderTopRightRadius: theme.radius.lg,
            paddingHorizontal: theme.spacing.lg,
            paddingTop: theme.spacing.md,
            paddingBottom: Math.max(theme.spacing.lg, insets.bottom),
          }}
        >
          <View style={{ alignItems: 'center', marginBottom: theme.spacing.md }}>
            <View
              style={{
                width: 36,
                height: 4,
                borderRadius: 2,
                backgroundColor: theme.colors.border,
              }}
            />
          </View>

          <Pressable
            onPress={onDismiss}
            accessibilityRole="button"
            accessibilityLabel={t('today.donatePrompt.dismiss')}
            style={{ position: 'absolute', top: theme.spacing.md, right: theme.spacing.lg }}
            hitSlop={12}
          >
            <Ionicons name="close" size={24} color={theme.colors.textMuted} />
          </Pressable>

          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              backgroundColor: theme.colors.surfaceAlt,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: theme.spacing.md,
            }}
          >
            <Ionicons name="heart-outline" size={28} color={theme.colors.goldDeep} />
          </View>

          <AppText variant="heading" semiBold accessibilityRole="header">
            {t('today.donatePrompt.title')}
          </AppText>
          <AppText variant="body" color={theme.colors.textMuted} style={{ marginTop: theme.spacing.sm }}>
            {t('today.donatePrompt.body')}
          </AppText>

          <AppButton
            label={t('today.donatePrompt.cta')}
            onPress={onDonate}
            style={{ marginTop: theme.spacing.lg }}
          />
          <AppButton
            label={t('today.donatePrompt.dismiss')}
            variant="secondary"
            onPress={onDismiss}
            style={{ marginTop: theme.spacing.sm }}
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}