import type { FamilyBackup } from '../../lib/family-backup-types';

import { getSql } from './neon';

function toIsoTimestamp(value: Date | string): string {
  if (value instanceof Date) return value.toISOString();
  return new Date(value).toISOString();
}
import { hashDeviceToken, newDeviceToken, newInviteCode, normalizeInviteCode, sha256Hex } from './sync-tokens';

export type DeviceAuth = {
  deviceId: string;
  familyId: string;
};

export async function createFamilyWithDevice(): Promise<{
  familyId: string;
  inviteCode: string;
  deviceToken: string;
}> {
  const sql = getSql();
  const deviceToken = newDeviceToken();
  const tokenHash = hashDeviceToken(deviceToken);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const inviteCode = newInviteCode();
    try {
      const rows = await sql`
        WITH fam AS (
          INSERT INTO families (invite_code)
          VALUES (${inviteCode})
          RETURNING id, invite_code
        ),
        dev AS (
          INSERT INTO devices (family_id, token_hash)
          SELECT id, ${tokenHash} FROM fam
          RETURNING id
        ),
        st AS (
          INSERT INTO family_sync_state (family_id, revision, backup_version, payload, content_sha256)
          SELECT id, 0, 2, '{}'::jsonb, '' FROM fam
          ON CONFLICT DO NOTHING
        )
        SELECT fam.id AS family_id, fam.invite_code FROM fam
      `;
      const row = rows[0] as { family_id: string; invite_code: string } | undefined;
      if (!row) throw new Error('Insert failed');
      return { familyId: row.family_id, inviteCode: row.invite_code, deviceToken };
    } catch {
      // Unique invite collision — retry.
    }
  }
  throw new Error('Could not allocate invite code');
}

export async function joinFamilyByInvite(inviteCodeRaw: string): Promise<{
  familyId: string;
  inviteCode: string;
  deviceToken: string;
}> {
  const inviteCode = normalizeInviteCode(inviteCodeRaw);
  if (!inviteCode) throw new Error('Invite code required');

  const sql = getSql();
  const families = await sql`
    SELECT id, invite_code FROM families WHERE invite_code = ${inviteCode} LIMIT 1
  `;
  const fam = families[0] as { id: string; invite_code: string } | undefined;
  if (!fam) throw new Error('Family not found');

  const deviceToken = newDeviceToken();
  const tokenHash = hashDeviceToken(deviceToken);
  await sql`
    INSERT INTO devices (family_id, token_hash) VALUES (${fam.id}, ${tokenHash})
  `;

  return { familyId: fam.id, inviteCode: fam.invite_code, deviceToken };
}

export async function authenticateDevice(bearer: string | undefined): Promise<DeviceAuth | null> {
  if (!bearer?.trim()) return null;
  const sql = getSql();
  const tokenHash = hashDeviceToken(bearer.trim());
  const rows = await sql`
    SELECT d.id AS device_id, d.family_id
    FROM devices d
    WHERE d.token_hash = ${tokenHash}
    LIMIT 1
  `;
  const row = rows[0] as { device_id: string; family_id: string } | undefined;
  if (!row) return null;

  await sql`UPDATE devices SET last_seen_at = now() WHERE id = ${row.device_id}`;
  return { deviceId: row.device_id, familyId: row.family_id };
}

export async function getFamilySyncState(familyId: string): Promise<{
  revision: number;
  backupVersion: number;
  updatedAt: string;
  backup: FamilyBackup | null;
}> {
  const sql = getSql();
  const rows = await sql`
    SELECT revision, backup_version, updated_at, payload
    FROM family_sync_state
    WHERE family_id = ${familyId}
    LIMIT 1
  `;
  const row = rows[0] as {
    revision: string;
    backup_version: number;
    updated_at: Date;
    payload: unknown;
  } | undefined;
  if (!row) {
    return { revision: 0, backupVersion: 2, updatedAt: new Date(0).toISOString(), backup: null };
  }

  const payload = row.payload as Record<string, unknown>;
  const hasData = payload && Object.keys(payload).length > 0;
  return {
    revision: Number(row.revision),
    backupVersion: row.backup_version,
    updatedAt: toIsoTimestamp(row.updated_at),
    backup: hasData ? (payload as unknown as FamilyBackup) : null,
  };
}

export async function putFamilySyncState(opts: {
  familyId: string;
  deviceId: string;
  expectedRevision: number;
  backup: FamilyBackup;
}): Promise<
  | { ok: true; revision: number; updatedAt: string }
  | { ok: false; conflict: true; revision: number; updatedAt: string }
> {
  const sql = getSql();
  const json = JSON.stringify(opts.backup);
  const contentHash = sha256Hex(json);

  const updated = await sql`
    UPDATE family_sync_state
    SET
      revision = revision + 1,
      backup_version = ${opts.backup.version},
      payload = ${json}::jsonb,
      content_sha256 = ${contentHash},
      updated_at = now(),
      updated_by_device_id = ${opts.deviceId}
    WHERE family_id = ${opts.familyId}
      AND revision = ${opts.expectedRevision}
    RETURNING revision, updated_at
  `;

  const row = updated[0] as { revision: string; updated_at: Date } | undefined;
  if (row) {
    return {
      ok: true,
      revision: Number(row.revision),
      updatedAt: toIsoTimestamp(row.updated_at),
    };
  }

  const current = await getFamilySyncState(opts.familyId);
  return {
    ok: false,
    conflict: true,
    revision: current.revision,
    updatedAt: current.updatedAt,
  };
}