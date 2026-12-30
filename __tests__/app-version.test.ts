import Constants from 'expo-constants';

import { getAppDisplayVersion } from '@/lib/app-version';

jest.mock('expo-constants', () => ({
  expoConfig: { version: '2.2.0' },
  nativeAppVersion: '2.2.0',
}));

describe('getAppDisplayVersion', () => {
  it('reads version from expo config', () => {
    expect(getAppDisplayVersion()).toBe('2.2.0');
  });

  it('falls back to nativeAppVersion when expoConfig is missing', () => {
    const mocked = Constants as { expoConfig?: { version?: string } };
    const previous = mocked.expoConfig;
    mocked.expoConfig = undefined;
    expect(getAppDisplayVersion()).toBe('2.2.0');
    mocked.expoConfig = previous;
  });
});
