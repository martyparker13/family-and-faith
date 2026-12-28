import {
  hashDeviceToken,
  newInviteCode,
  normalizeInviteCode,
  sha256Hex,
} from '../api/_lib/sync-tokens';

describe('sync-tokens', () => {
  it('normalizes invite codes', () => {
    expect(normalizeInviteCode(' faith-7k3m ')).toBe('FAITH-7K3M');
  });

  it('generates FAITH- prefixed invite codes', () => {
    expect(newInviteCode()).toMatch(/^FAITH-[A-Z2-9]{4}$/);
  });

  it('hashes tokens deterministically', () => {
    expect(hashDeviceToken('abc')).toBe(hashDeviceToken('abc'));
    expect(sha256Hex('test')).toHaveLength(64);
  });
});