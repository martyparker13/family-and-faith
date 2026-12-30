import { getSyncApiBaseUrl, isFamilySyncConfigured } from '@/lib/sync/config';

describe('sync config', () => {
  const originalSync = process.env.EXPO_PUBLIC_SYNC_API_URL;
  const originalDonate = process.env.EXPO_PUBLIC_DONATIONS_API_URL;

  afterEach(() => {
    process.env.EXPO_PUBLIC_SYNC_API_URL = originalSync;
    process.env.EXPO_PUBLIC_DONATIONS_API_URL = originalDonate;
  });

  it('prefers dedicated sync URL', () => {
    process.env.EXPO_PUBLIC_SYNC_API_URL = 'https://sync.example.com/';
    process.env.EXPO_PUBLIC_DONATIONS_API_URL = 'https://donate.example.com/';
    expect(getSyncApiBaseUrl()).toBe('https://sync.example.com');
    expect(isFamilySyncConfigured()).toBe(true);
  });

  it('falls back to donations API URL', () => {
    delete process.env.EXPO_PUBLIC_SYNC_API_URL;
    process.env.EXPO_PUBLIC_DONATIONS_API_URL = 'https://donate.example.com';
    expect(getSyncApiBaseUrl()).toBe('https://donate.example.com');
  });

  it('is unconfigured when both are missing', () => {
    delete process.env.EXPO_PUBLIC_SYNC_API_URL;
    delete process.env.EXPO_PUBLIC_DONATIONS_API_URL;
    expect(getSyncApiBaseUrl()).toBeUndefined();
    expect(isFamilySyncConfigured()).toBe(false);
  });
});