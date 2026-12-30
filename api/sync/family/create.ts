import type { VercelRequest, VercelResponse } from '@vercel/node';

import { createFamilyWithDevice } from '../../_lib/sync-db';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const result = await createFamilyWithDevice();
    return res.status(201).json({
      familyId: result.familyId,
      inviteCode: result.inviteCode,
      deviceToken: result.deviceToken,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Could not create family';
    if (message.includes('NEON_DATABASE_URL')) {
      return res.status(503).json({ error: 'Sync database is not configured' });
    }
    return res.status(500).json({ error: message });
  }
}