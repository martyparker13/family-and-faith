import fs from 'fs';
import path from 'path';

import {
  BACKUP_VERSION,
  isSupportedBackupVersion,
  type FamilyBackup,
} from '@/lib/family-backup-types';

describe('family-backup-types', () => {
  it('accepts supported backup versions', () => {
    expect(BACKUP_VERSION).toBe(2);
    expect(isSupportedBackupVersion(1)).toBe(true);
    expect(isSupportedBackupVersion(2)).toBe(true);
    expect(isSupportedBackupVersion(99)).toBe(false);
  });

  it('is free of client-only imports (sync API safety)', () => {
    const src = fs.readFileSync(
      path.join(__dirname, '../lib/family-backup-types.ts'),
      'utf8'
    );
    expect(src).not.toMatch(/react-native|zustand|@\/store|expo-/);
  });
});

describe('api sync server imports', () => {
  const repoRoot = path.join(__dirname, '..');

  const serverFiles = [
    'api/sync/state.ts',
    'api/_lib/sync-db.ts',
    'api/sync/family/create.ts',
    'api/sync/family/join.ts',
  ];

  it.each(serverFiles)('%s must not import lib/export-data', (relativePath) => {
    const src = fs.readFileSync(path.join(repoRoot, relativePath), 'utf8');
    expect(src).not.toMatch(/from ['"].*export-data['"]/);
  });
});

// Compile-time check: FamilyBackup is structural enough for JSON payloads.
const _shapeCheck: FamilyBackup = {
  version: 2,
  exportedAt: '',
  settings: {},
  progress: {
    completedDays: {},
    devotionalDays: {},
    prayerDays: {},
    practicedWeeks: {},
    slotCompletions: { morning: {}, dinner: {}, bedtime: {} },
    familyChallengesDone: {},
  },
  journal: {},
  favorites: [],
  prayerList: [],
};
void _shapeCheck;