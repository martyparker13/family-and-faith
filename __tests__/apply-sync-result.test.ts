import { applySyncResult } from '@/lib/sync/apply-sync-result';
import { useSyncLink } from '@/store/sync';

describe('applySyncResult', () => {
  beforeEach(() => {
    useSyncLink.getState().unlinkDevice();
  });

  it('updates revision and clears error on success', () => {
    useSyncLink.getState().setLastError('old');
    useSyncLink.getState().setServerRevision(3);

    applySyncResult({ ok: true, revision: 7, pulled: true, pushed: true });

    const state = useSyncLink.getState();
    expect(state.serverRevision).toBe(7);
    expect(state.lastError).toBeNull();
    expect(state.lastSyncedAt).toBeTruthy();
  });

  it('sets last error on failure', () => {
    applySyncResult({ ok: false, error: 'boom' });
    expect(useSyncLink.getState().lastError).toBe('boom');
  });
});