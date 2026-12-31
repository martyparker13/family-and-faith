import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface DonatePromptState {
  /** ISO timestamp of the last time the Today donate sheet was shown. */
  lastDonatePromptAt: string | null;
  markPromptShown: (at?: string) => void;
}

export const useDonatePrompt = create<DonatePromptState>()(
  persist(
    (set) => ({
      lastDonatePromptAt: null,
      markPromptShown: (at = new Date().toISOString()) => set({ lastDonatePromptAt: at }),
    }),
    {
      name: 'ff-donate-prompt',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);