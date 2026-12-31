import NetInfo from '@react-native-community/netinfo';

import {
  attemptAutoFamilySync,
  autoSyncRuntime,
  resetAutoSyncRuntimeForTests,
} from '@/lib/sync/auto-family-sync';
import { AUTO_SYNC_DEBOUNCE_MS } from '@/lib/sync/auto-sync-policy';
import { runFamilySync } from '@/lib/sync/run-sync';
import { useSyncLink } from '@/store/sync';

jest.mock('@react-native-community/netinfo', () => ({
  fetch: jest.fn(),
}));

jest.mock('@/lib/sync/run-sync', () => ({
  runFamilySync: jest.fn(),
}));

const mockFetch = NetInfo.fetch as jest.Mock;
const mockRunFamilySync = runFamilySync as jest.Mock;

describe('attemptAutoFamilySync', () => {
  const originalSync = process.env.EXPO_PUBLIC_SYNC_API_URL;

  beforeEach(() => {
    resetAutoSyncRuntimeForTests();
    process.env.EXPO_PUBLIC_SYNC_API_URL = 'https://sync.example.com';
    useSyncLink.getState().unlinkDevice();
    mockFetch.mockReset();
    mockRunFamilySync.mockReset();
  });

  afterEach(() => {
    process.env.EXPO_PUBLIC_SYNC_API_URL = originalSync;
    useSyncLink.getState().unlinkDevice();
  });

  it('skips when device is not linked', async () => {
    mockFetch.mockResolvedValue({ isConnected: true, type: 'wifi' });
    expect(await attemptAutoFamilySync()).toBe('skipped');
    expect(mockRunFamilySync).not.toHaveBeenCalled();
  });

  it('skips on cellular', async () => {
    useSyncLink.getState().linkDevice({
      familyId: 'f1',
      inviteCode: 'CODE',
      deviceToken: 'token',
    });
    mockFetch.mockResolvedValue({ isConnected: true, type: 'cellular' });
    expect(await attemptAutoFamilySync()).toBe('skipped');
    expect(mockRunFamilySync).not.toHaveBeenCalled();
  });

  it('runs on wifi when linked and records success for debounce', async () => {
    useSyncLink.getState().linkDevice({
      familyId: 'f1',
      inviteCode: 'CODE',
      deviceToken: 'token',
    });
    mockFetch.mockResolvedValue({ isConnected: true, type: 'wifi' });
    mockRunFamilySync.mockResolvedValue({ ok: true, revision: 2, pulled: true, pushed: true });

    const now = Date.now();
    expect(await attemptAutoFamilySync(now)).toBe('ran');
    expect(mockRunFamilySync).toHaveBeenCalledWith('token', 0);
    expect(useSyncLink.getState().serverRevision).toBe(2);
    expect(useSyncLink.getState().lastError).toBeNull();

    mockRunFamilySync.mockClear();
    expect(await attemptAutoFamilySync(now + 1000)).toBe('skipped');
    expect(mockRunFamilySync).not.toHaveBeenCalled();
  });

  it('sets last error on failure without debouncing success', async () => {
    useSyncLink.getState().linkDevice({
      familyId: 'f1',
      inviteCode: 'CODE',
      deviceToken: 'token',
    });
    mockFetch.mockResolvedValue({ isConnected: true, type: 'wifi' });
    mockRunFamilySync.mockResolvedValue({ ok: false, error: 'Network down' });

    expect(await attemptAutoFamilySync()).toBe('failed');
    expect(useSyncLink.getState().lastError).toBe('Network down');

    mockRunFamilySync.mockResolvedValue({ ok: true, revision: 1, pulled: false, pushed: true });
    expect(await attemptAutoFamilySync()).toBe('ran');
  });

  it('allows retry after debounce window', async () => {
    useSyncLink.getState().linkDevice({
      familyId: 'f1',
      inviteCode: 'CODE',
      deviceToken: 'token',
    });
    mockFetch.mockResolvedValue({ isConnected: true, type: 'wifi' });
    mockRunFamilySync.mockResolvedValue({ ok: true, revision: 1, pulled: false, pushed: true });

    const t0 = 5_000_000;
    await attemptAutoFamilySync(t0);
    autoSyncRuntime.lastSuccessAtMs = t0;

    mockRunFamilySync.mockClear();
    expect(await attemptAutoFamilySync(t0 + AUTO_SYNC_DEBOUNCE_MS - 1)).toBe('skipped');

    mockRunFamilySync.mockResolvedValue({ ok: true, revision: 2, pulled: true, pushed: true });
    expect(await attemptAutoFamilySync(t0 + AUTO_SYNC_DEBOUNCE_MS)).toBe('ran');
    expect(mockRunFamilySync).toHaveBeenCalled();
  });
});