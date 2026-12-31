import type { FamilyBackup } from '@/lib/family-backup-types';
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
  const text = await response.text().catch(() => '');
  if (text) {
    try {
      const payload = JSON.parse(text) as { error?: string };
      if (payload.error) return payload.error;
    } catch {
      if (text.includes('FUNCTION_INVOCATION_FAILED')) {
        return 'Sync server error. Try again in a few minutes.';
      }
      const snippet = text.trim().split('\n')[0]?.slice(0, 160);
      if (snippet) return snippet;
    }
  }
  return `Sync request failed (${response.status})`;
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