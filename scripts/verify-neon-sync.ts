import { readFileSync } from 'fs';
import { join } from 'path';

import { createFamilyWithDevice } from '../api/_lib/sync-db';
import { getSql } from '../api/_lib/neon';

function loadEnvLocal() {
  try {
    const text = readFileSync(join(process.cwd(), '.env.local'), 'utf8');
    for (const line of text.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq);
      const value = trimmed.slice(eq + 1);
      if (!process.env[key]) process.env[key] = value;
    }
  } catch {
    // use inherited env (Vercel / CI)
  }
}

loadEnvLocal();

if (!process.env.NEON_DATABASE_URL && !process.env.DATABASE_URL) {
  console.error('Missing NEON_DATABASE_URL or DATABASE_URL');
  process.exit(1);
}

async function main() {
  const sql = getSql();
  const ping = await sql`SELECT 1 AS ok`;
  if (!ping[0] || (ping[0] as { ok: number }).ok !== 1) {
    console.error('Neon ping failed', ping);
    process.exit(1);
  }

  const result = await createFamilyWithDevice();
  console.log(
    JSON.stringify({
      ok: true,
      familyId: result.familyId,
      inviteCode: result.inviteCode,
      deviceTokenLength: result.deviceToken.length,
    }),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});