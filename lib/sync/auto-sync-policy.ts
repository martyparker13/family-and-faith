/** Minimum time between successful automatic syncs. */
export const AUTO_SYNC_DEBOUNCE_MS = 60_000;

export type NetInfoSnapshot = {
  isConnected: boolean | null;
  type: string;
};

/** Auto sync runs only when online over Wi‑Fi (unknown allowed for simulators/dev). */
export function isWifiForAutoSync(net: NetInfoSnapshot): boolean {
  if (net.isConnected !== true) return false;
  if (net.type === 'wifi') return true;
  if (net.type === 'unknown') return true;
  return false;
}

export function shouldSkipDebouncedAutoSync(params: {
  inFlight: boolean;
  lastSuccessAtMs: number | null;
  nowMs: number;
}): boolean {
  if (params.inFlight) return true;
  if (
    params.lastSuccessAtMs !== null &&
    params.nowMs - params.lastSuccessAtMs < AUTO_SYNC_DEBOUNCE_MS
  ) {
    return true;
  }
  return false;
}

export function passesAutoSyncGates(params: {
  syncConfigured: boolean;
  deviceLinked: boolean;
  net: NetInfoSnapshot;
}): boolean {
  if (!params.syncConfigured || !params.deviceLinked) return false;
  return isWifiForAutoSync(params.net);
}