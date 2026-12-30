/** HTTPS base for sync API (usually the same Vercel project as donations). */
export function getSyncApiBaseUrl(): string | undefined {
  const syncUrl = process.env.EXPO_PUBLIC_SYNC_API_URL;
  if (syncUrl && syncUrl.length > 0) {
    return syncUrl.replace(/\/$/, '');
  }
  const donateUrl = process.env.EXPO_PUBLIC_DONATIONS_API_URL;
  if (donateUrl && donateUrl.length > 0) {
    return donateUrl.replace(/\/$/, '');
  }
  return undefined;
}

export function isFamilySyncConfigured(): boolean {
  return Boolean(getSyncApiBaseUrl());
}