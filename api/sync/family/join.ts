import type { VercelRequest, VercelResponse } from '@vercel/node';

import { joinFamilyByInvite } from '../../_lib/sync-db';

type JoinBody = {
  inviteCode?: string;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = (req.body ?? {}) as JoinBody;
  const inviteCode = typeof body.inviteCode === 'string' ? body.inviteCode : '';
  if (!inviteCode.trim()) {
    return res.status(400).json({ error: 'inviteCode is required' });
  }

  try {
    const result = await joinFamilyByInvite(inviteCode);
    return res.status(200).json({
      familyId: result.familyId,
      inviteCode: result.inviteCode,
      deviceToken: result.deviceToken,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Could not join family';
    if (message.includes('NEON_DATABASE_URL')) {
      return res.status(503).json({ error: 'Sync database is not configured' });
    }
    if (message === 'Family not found') {
      return res.status(404).json({ error: message });
    }
    return res.status(500).json({ error: message });
  }
}