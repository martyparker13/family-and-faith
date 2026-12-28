import type { VercelRequest } from '@vercel/node';

export function readBearerToken(req: VercelRequest): string | undefined {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return undefined;
  return auth.slice('Bearer '.length).trim();
}