import { useSyncLink } from '@/store/sync';

import type { SyncRunResult } from '@/lib/sync/run-sync';

/** Update link state from a completed sync (manual or automatic). */
export function applySyncResult(result: SyncRunResult): void {
  if (!result.ok) {
    useSyncLink.getState().setLastError(result.error);
    return;
  }
  useSyncLink.getState().setServerRevision(result.revision);
  useSyncLink.getState().setLastSynced(new Date().toISOString());
}