import { createHash, randomBytes } from 'crypto';

const INVITE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Hash a bearer token for storage (pepper optional). */
export function hashDeviceToken(token: string): string {
  const pepper = process.env.SYNC_TOKEN_PEPPER ?? '';
  return createHash('sha256').update(`${pepper}:${token}`).digest('hex');
}

export function newDeviceToken(): string {
  return randomBytes(32).toString('hex');
}

/** Invite code like FAITH-7K3M (display + join key). */
export function newInviteCode(): string {
  const part = (len: number) => {
    const bytes = randomBytes(len);
    let out = '';
    for (let i = 0; i < len; i += 1) {
      out += INVITE_ALPHABET[bytes[i]! % INVITE_ALPHABET.length];
    }
    return out;
  };
  return `FAITH-${part(4)}`;
}

export function normalizeInviteCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

export function sha256Hex(data: string): string {
  return createHash('sha256').update(data, 'utf8').digest('hex');
}