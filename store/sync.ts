import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface SyncLinkState {
  familyId: string | null;
  inviteCode: string | null;
  deviceToken: string | null;
  serverRevision: number;
  lastSyncedAt: string | null;
  lastError: string | null;

  linkDevice: (opts: { familyId: string; inviteCode: string; deviceToken: string }) => void;
  unlinkDevice: () => void;
  setServerRevision: (revision: number) => void;
  setLastSynced: (iso: string) => void;
  setLastError: (message: string | null) => void;
}

export const useSyncLink = create<SyncLinkState>()(
  persist(
    (set) => ({
      familyId: null,
      inviteCode: null,
      deviceToken: null,
      serverRevision: 0,
      lastSyncedAt: null,
      lastError: null,

      linkDevice: ({ familyId, inviteCode, deviceToken }) =>
        set({
          familyId,
          inviteCode,
          deviceToken,
          serverRevision: 0,
          lastSyncedAt: null,
          lastError: null,
        }),
      unlinkDevice: () =>
        set({
          familyId: null,
          inviteCode: null,
          deviceToken: null,
          serverRevision: 0,
          lastSyncedAt: null,
          lastError: null,
        }),
      setServerRevision: (serverRevision) => set({ serverRevision }),
      setLastSynced: (lastSyncedAt) => set({ lastSyncedAt, lastError: null }),
      setLastError: (lastError) => set({ lastError }),
    }),
    {
      name: 'ff-sync-link',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export function isDeviceLinked(): boolean {
  return Boolean(useSyncLink.getState().deviceToken);
}