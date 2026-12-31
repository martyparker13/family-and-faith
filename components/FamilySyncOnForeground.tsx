import React, { useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import { attemptAutoFamilySync } from '@/lib/sync/auto-family-sync';

/** Runs silent auto sync when linked, on Wi‑Fi, after launch and on return to foreground. */
export function FamilySyncOnForeground() {
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    void attemptAutoFamilySync();

    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (appState.current.match(/inactive|background/) && nextState === 'active') {
        void attemptAutoFamilySync();
      }
      appState.current = nextState;
    });

    return () => subscription.remove();
  }, []);

  return null;
}