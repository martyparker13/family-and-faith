import { neon, neonConfig } from '@neondatabase/serverless';

// Node.js (local tests / scripts): Neon's driver needs a WebSocket implementation.
if (typeof WebSocket === 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  neonConfig.webSocketConstructor = require('ws');
}

/** Lazy SQL client for Vercel serverless (NEON_DATABASE_URL; DATABASE_URL from neon deploy). */
export function getSql() {
  const url = process.env.NEON_DATABASE_URL ?? process.env.DATABASE_URL;
  if (!url) {
    throw new Error('NEON_DATABASE_URL is not configured');
  }
  return neon(url);
}