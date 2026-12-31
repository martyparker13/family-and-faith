import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';

import { DonatePromptSheet } from '@/components/DonatePromptSheet';
import { shouldShowDonatePrompt } from '@/lib/donations/donate-prompt-schedule';
import { isNativeIapRuntime } from '@/lib/donations/runtime';
import { isStripeDonationsConfigured } from '@/lib/donations/stripe-env';
import { useDonatePrompt } from '@/store/donate-prompt';
import { useSettings } from '@/store/settings';

const PROMPT_DELAY_MS = 900;

/**
 * Presents the optional donate sheet on the Today tab at most once per
 * {@link DONATE_PROMPT_COOLDOWN_DAYS} days when Stripe giving is configured.
 */
export function TodayDonatePrompt() {
  const onboarded = useSettings((s) => s.onboarded);
  const lastDonatePromptAt = useDonatePrompt((s) => s.lastDonatePromptAt);
  const markPromptShown = useDonatePrompt((s) => s.markPromptShown);
  const [visible, setVisible] = useState(false);

  const donationsReady = isNativeIapRuntime() && isStripeDonationsConfigured();

  useFocusEffect(
    useCallback(() => {
      if (!onboarded || !donationsReady) return;

      if (!shouldShowDonatePrompt(lastDonatePromptAt)) return;

      let cancelled = false;
      const timer = setTimeout(() => {
        if (cancelled) return;
        markPromptShown();
        setVisible(true);
      }, PROMPT_DELAY_MS);

      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }, [donationsReady, lastDonatePromptAt, markPromptShown, onboarded])
  );

  if (!donationsReady) return null;

  const close = () => setVisible(false);

  const openDonate = () => {
    setVisible(false);
    router.push('/donate');
  };

  return <DonatePromptSheet visible={visible} onDismiss={close} onDonate={openDonate} />;
}