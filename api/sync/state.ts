import type { VercelRequest, VercelResponse } from '@vercel/node';

import {
  type FamilyBackup,
  isSupportedBackupVersion,
} from '../../lib/family-backup-types';

import {
  authenticateDevice,
  getFamilySyncState,
  putFamilySyncState,
} from '../_lib/sync-db';
import { readBearerToken } from '../_lib/sync-http';

type PutBody = {
  expectedRevision?: number;
  backup?: FamilyBackup;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const token = readBearerToken(req);

  let auth;
  try {
    auth = await authenticateDevice(token);
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Database error';
    if (message.includes('NEON_DATABASE_URL')) {
      return res.status(503).json({ error: 'Sync database is not configured' });
    }
    return res.status(500).json({ error: message });
  }

  if (!auth) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method === 'GET') {
    try {
      const state = await getFamilySyncState(auth.familyId);
      return res.status(200).json({
        revision: state.revision,
        backupVersion: state.backupVersion,
        updatedAt: state.updatedAt,
        backup: state.backup,
      });
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not read sync state';
      return res.status(500).json({ error: message });
    }
  }

  if (req.method === 'PUT') {
    const body = (req.body ?? {}) as PutBody;
    const backup = body.backup;
    if (!backup || typeof backup !== 'object') {
      return res.status(400).json({ error: 'backup is required' });
    }
    if (!isSupportedBackupVersion(backup.version)) {
      return res.status(400).json({ error: 'Unsupported backup version' });
    }
    const expectedRevision =
      typeof body.expectedRevision === 'number' ? body.expectedRevision : 0;

    try {
      const result = await putFamilySyncState({
        familyId: auth.familyId,
        deviceId: auth.deviceId,
        expectedRevision,
        backup,
      });
      if (result.ok) {
        return res.status(200).json({
          revision: result.revision,
          updatedAt: result.updatedAt,
        });
      }
      return res.status(409).json({
        error: 'Conflict',
        revision: result.revision,
        updatedAt: result.updatedAt,
      });
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not save sync state';
      return res.status(500).json({ error: message });
    }
  }

  res.setHeader('Allow', 'GET, PUT');
  return res.status(405).json({ error: 'Method not allowed' });
}