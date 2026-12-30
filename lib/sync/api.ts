import type { FamilyBackup } from '@/lib/export-data';
import { getSyncApiBaseUrl } from '@/lib/sync/config';

export class SyncApiError extends Error {
  constructor(
    message: string,
    readonly status?: number
  ) {
    super(message);
    this.name = 'SyncApiError';
  }
}

export type CreateFamilyResponse = {
  familyId: string;
  inviteCode: string;
  deviceToken: string;
};

export type SyncStateResponse = {
  revision: number;
  backupVersion: number;
  updatedAt: string;
  backup: FamilyBackup | null;
};

async function parseError(response: Response): Promise<string> {
  const payload = (await response.json().catch(() => ({}))) as { error?: string };
  return payload.error ?? 'Sync request failed';
}

function baseUrlOrThrow(): string {
  const base = getSyncApiBaseUrl();
  if (!base) throw new SyncApiError('Sync API URL is not configured');
  return base;
}

export async function apiCreateFamily(): Promise<CreateFamilyResponse> {
  const response = await fetch(`${baseUrlOrThrow()}/api/sync/family/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) {
    throw new SyncApiError(await parseError(response), response.status);
  }
  return (await response.json()) as CreateFamilyResponse;
}

export async function apiJoinFamily(inviteCode: string): Promise<CreateFamilyResponse> {
  const response = await fetch(`${baseUrlOrThrow()}/api/sync/family/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ inviteCode }),
  });
  if (!response.ok) {
    throw new SyncApiError(await parseError(response), response.status);
  }
  return (await response.json()) as CreateFamilyResponse;
}

export async function apiPullSyncState(deviceToken: string): Promise<SyncStateResponse> {
  const response = await fetch(`${baseUrlOrThrow()}/api/sync/state`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${deviceToken}` },
  });
  if (!response.ok) {
    throw new SyncApiError(await parseError(response), response.status);
  }
  return (await response.json()) as SyncStateResponse;
}

export async function apiPushSyncState(
  deviceToken: string,
  backup: FamilyBackup,
  expectedRevision: number
): Promise<{ revision: number; updatedAt: string }> {
  const response = await fetch(`${baseUrlOrThrow()}/api/sync/state`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${deviceToken}`,
    },
    body: JSON.stringify({ expectedRevision, backup }),
  });
  if (response.status === 409) {
    const payload = (await response.json()) as { revision?: number };
    throw new SyncApiError('Conflict', 409);
  }
  if (!response.ok) {
    throw new SyncApiError(await parseError(response), response.status);
  }
  return (await response.json()) as { revision: number; updatedAt: string };
}