import NetInfo from '@react-native-community/netinfo';

import { applySyncResult } from '@/lib/sync/apply-sync-result';
import { isFamilySyncConfigured } from '@/lib/sync/config';
import {
  passesAutoSyncGates,
  shouldSkipDebouncedAutoSync,
} from '@/lib/sync/auto-sync-policy';
import { runFamilySync } from '@/lib/sync/run-sync';
import { isDeviceLinked, useSyncLink } from '@/store/sync';

export type AutoSyncAttemptResult = 'skipped' | 'ran' | 'failed';

export const autoSyncRuntime = {
  inFlight: false,
  lastSuccessAtMs: null as number | null,
};

export function resetAutoSyncRuntimeForTests(): void {
  autoSyncRuntime.inFlight = false;
  autoSyncRuntime.lastSuccessAtMs = null;
}

/** Silent family sync for foreground / launch (gated, debounced). */
export async function attemptAutoFamilySync(
  nowMs: number = Date.now()
): Promise<AutoSyncAttemptResult> {
  if (
    shouldSkipDebouncedAutoSync({
      inFlight: autoSyncRuntime.inFlight,
      lastSuccessAtMs: autoSyncRuntime.lastSuccessAtMs,
      nowMs,
    })
  ) {
    return 'skipped';
  }

  const netState = await NetInfo.fetch();
  const net = {
    isConnected: netState.isConnected ?? null,
    type: netState.type,
  };

  if (
    !passesAutoSyncGates({
      syncConfigured: isFamilySyncConfigured(),
      deviceLinked: isDeviceLinked(),
      net,
    })
  ) {
    return 'skipped';
  }

  const { deviceToken, serverRevision } = useSyncLink.getState();
  if (!deviceToken) {
    return 'skipped';
  }

  if (autoSyncRuntime.inFlight) {
    return 'skipped';
  }
  autoSyncRuntime.inFlight = true;

  try {
    const result = await runFamilySync(deviceToken, serverRevision);
    if (!result.ok) {
      useSyncLink.getState().setLastError(result.error);
      return 'failed';
    }
    applySyncResult(result);
    autoSyncRuntime.lastSuccessAtMs = nowMs;
    return 'ran';
  } finally {
    autoSyncRuntime.inFlight = false;
  }
}