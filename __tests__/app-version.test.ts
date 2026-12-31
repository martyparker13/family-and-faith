import Constants from 'expo-constants';

import { getAppDisplayVersion } from '@/lib/app-version';

jest.mock('expo-constants', () => ({
  expoConfig: { version: '2.2.2' },
  nativeAppVersion: '2.2.2',
}));

describe('getAppDisplayVersion', () => {
  it('reads version from expo config', () => {
    expect(getAppDisplayVersion()).toBe('2.2.2');
  });

  it('falls back to nativeAppVersion when expoConfig is missing', () => {
    const mocked = Constants as { expoConfig?: { version?: string } };
    const previous = mocked.expoConfig;
    mocked.expoConfig = undefined;
    expect(getAppDisplayVersion()).toBe('2.2.2');
    mocked.expoConfig = previous;
  });
});
