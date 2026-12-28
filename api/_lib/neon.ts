import { neon } from '@neondatabase/serverless';

/** Lazy SQL client for Vercel serverless (uses NEON_DATABASE_URL). */
export function getSql() {
  const url = process.env.NEON_DATABASE_URL;
  if (!url) {
    throw new Error('NEON_DATABASE_URL is not configured');
  }
  return neon(url);
}