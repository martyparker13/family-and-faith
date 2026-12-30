import { buildFamilyBackupFromStores } from '@/lib/export-data';
import {
  applyMergedFamilyStores,
  mergeBackupIntoLocal,
  type LocalStores,
} from '@/lib/import-data';
import { apiPullSyncState, apiPushSyncState, SyncApiError } from '@/lib/sync/api';
import { useFavorites } from '@/store/favorites';
import { useJournal } from '@/store/journal';
import { useKidQuestions } from '@/store/kid-questions';
import { usePrayerList } from '@/store/prayer-list';
import { useProgress } from '@/store/progress';

function localStoresSnapshot(): LocalStores {
  const progress = useProgress.getState();
  return {
    journal: useJournal.getState().entries,
    favorites: useFavorites.getState().favorites,
    prayerList: usePrayerList.getState().requests,
    kidQuestions: useKidQuestions.getState().questions,
    progress: {
      completedDays: progress.completedDays,
      devotionalDays: progress.devotionalDays,
      prayerDays: progress.prayerDays,
      practicedWeeks: progress.practicedWeeks,
      slotCompletions: progress.slotCompletions,
      familyChallengesDone: progress.familyChallengesDone,
      familyChallengeNotes: progress.familyChallengeNotes,
      prayerParticipation: progress.prayerParticipation,
      celebratedBookMilestones: progress.celebratedBookMilestones,
      celebratedMilestones: progress.celebratedMilestones,
    },
  };
}

export type SyncRunResult =
  | { ok: true; revision: number; pulled: boolean; pushed: boolean }
  | { ok: false; error: string };

/** Pull remote, merge locally, then push merged snapshot (with one conflict retry). */
export async function runFamilySync(
  deviceToken: string,
  localRevision: number
): Promise<SyncRunResult> {
  let pulled = false;
  let revision = localRevision;

  try {
    const remote = await apiPullSyncState(deviceToken);
    revision = remote.revision;
    if (remote.backup) {
      const merged = mergeBackupIntoLocal(localStoresSnapshot(), remote.backup);
      applyMergedFamilyStores(merged, remote.backup.settings);
      pulled = true;
    }

    const backup = buildFamilyBackupFromStores();
    const tryPush = async (expected: number) =>
      apiPushSyncState(deviceToken, backup, expected);

    try {
      const pushed = await tryPush(revision);
      return { ok: true, revision: pushed.revision, pulled, pushed: true };
    } catch (e) {
      if (!(e instanceof SyncApiError) || e.status !== 409) {
        throw e;
      }
      const remoteAgain = await apiPullSyncState(deviceToken);
      revision = remoteAgain.revision;
      if (remoteAgain.backup) {
        const merged = mergeBackupIntoLocal(localStoresSnapshot(), remoteAgain.backup);
        applyMergedFamilyStores(merged, remoteAgain.backup.settings);
        pulled = true;
      }
      const backupAfterMerge = buildFamilyBackupFromStores();
      const pushed = await apiPushSyncState(deviceToken, backupAfterMerge, revision);
      return { ok: true, revision: pushed.revision, pulled, pushed: true };
    }
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Sync failed';
    return { ok: false, error: message };
  }
}