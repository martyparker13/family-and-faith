import {
  AUTO_SYNC_DEBOUNCE_MS,
  isWifiForAutoSync,
  passesAutoSyncGates,
  shouldSkipDebouncedAutoSync,
} from '@/lib/sync/auto-sync-policy';

describe('auto-sync policy', () => {
  describe('isWifiForAutoSync', () => {
    it('allows wifi when connected', () => {
      expect(isWifiForAutoSync({ isConnected: true, type: 'wifi' })).toBe(true);
    });

    it('allows unknown for simulators when connected', () => {
      expect(isWifiForAutoSync({ isConnected: true, type: 'unknown' })).toBe(true);
    });

    it('blocks cellular', () => {
      expect(isWifiForAutoSync({ isConnected: true, type: 'cellular' })).toBe(false);
    });

    it('blocks when offline', () => {
      expect(isWifiForAutoSync({ isConnected: false, type: 'wifi' })).toBe(false);
      expect(isWifiForAutoSync({ isConnected: null, type: 'wifi' })).toBe(false);
    });
  });

  describe('shouldSkipDebouncedAutoSync', () => {
    const now = 1_000_000;

    it('skips when in flight', () => {
      expect(
        shouldSkipDebouncedAutoSync({
          inFlight: true,
          lastSuccessAtMs: null,
          nowMs: now,
        })
      ).toBe(true);
    });

    it('skips within debounce window', () => {
      expect(
        shouldSkipDebouncedAutoSync({
          inFlight: false,
          lastSuccessAtMs: now - AUTO_SYNC_DEBOUNCE_MS + 1,
          nowMs: now,
        })
      ).toBe(true);
    });

    it('allows after debounce window', () => {
      expect(
        shouldSkipDebouncedAutoSync({
          inFlight: false,
          lastSuccessAtMs: now - AUTO_SYNC_DEBOUNCE_MS,
          nowMs: now,
        })
      ).toBe(false);
    });

    it('allows when never succeeded before', () => {
      expect(
        shouldSkipDebouncedAutoSync({
          inFlight: false,
          lastSuccessAtMs: null,
          nowMs: now,
        })
      ).toBe(false);
    });
  });

  describe('passesAutoSyncGates', () => {
    it('requires configured, linked, and wifi', () => {
      expect(
        passesAutoSyncGates({
          syncConfigured: true,
          deviceLinked: true,
          net: { isConnected: true, type: 'wifi' },
        })
      ).toBe(true);

      expect(
        passesAutoSyncGates({
          syncConfigured: false,
          deviceLinked: true,
          net: { isConnected: true, type: 'wifi' },
        })
      ).toBe(false);

      expect(
        passesAutoSyncGates({
          syncConfigured: true,
          deviceLinked: false,
          net: { isConnected: true, type: 'wifi' },
        })
      ).toBe(false);

      expect(
        passesAutoSyncGates({
          syncConfigured: true,
          deviceLinked: true,
          net: { isConnected: true, type: 'cellular' },
        })
      ).toBe(false);
    });
  });
});