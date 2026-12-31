# Optional device sync (Link devices)

Faith & Family stays **local-first**. **Link devices** is opt-in: it copies a
`FamilyBackup` JSON document to Neon (via Vercel serverless) so another phone
or tablet in your family can merge the same progress, journal, prayers, and
settings.

Manual **Export / Import** in Settings still works and uses the same merge
rules as sync.

## Architecture (short)

| Piece | Location |
|-------|----------|
| Client UI | Settings → Link devices (`components/DeviceSyncSection.tsx`) |
| Local link state | `store/sync.ts` (`ff-sync-link`) |
| Backup shape | `lib/family-backup-types.ts` (`BACKUP_VERSION = 2`; client re-exports via `lib/export-data.ts`) |
| Merge | `lib/import-data.ts` (`mergeBackupIntoLocal`) |
| Pull/push | `lib/sync/run-sync.ts` |
| API | `api/sync/family/create`, `join`, `state` |
| DB migration | `api/sync/migrations/001_init.sql` |

**Auth:** Create family → invite code + device bearer token. Join with code →
new device token. API uses `Authorization: Bearer <token>` (only a hash is
stored in Neon).

**Conflicts:** Server revision + optimistic concurrency; client merges on pull
(keep-newer timestamps, same as import).

## Operator setup (Neon + Vercel)

1. **Neon:** Create a project → SQL Editor → run `api/sync/migrations/001_init.sql`.
2. **Vercel** (same project as Stripe donations is fine):

   | Variable | Purpose |
   |----------|---------|
   | `NEON_DATABASE_URL` | Pooled Postgres connection string (same value as `DATABASE_URL` from `neon deploy`) |
   | `SYNC_TOKEN_PEPPER` | Optional secret mixed into device-token hashes |

3. **Expo / EAS** (preview/production env):

   | Variable | Purpose |
   |----------|---------|
   | `EXPO_PUBLIC_SYNC_API_URL` | `https://faithnfamily.vercel.app` |
   | | If unset, falls back to `EXPO_PUBLIC_DONATIONS_API_URL` |

4. **Smoke test** after deploy:

   ```bash
   curl -s -X POST "$BASE/api/sync/family/create" | jq
   ```

5. In the app (build with env above): Settings → **Create family link** → copy
   invite code → second device **Join** → **Sync now** on both.

## Automatic sync (foreground)

When `EXPO_PUBLIC_SYNC_API_URL` (or donations URL fallback) is set and the
device is **linked**, the app also syncs silently:

| Trigger | Behavior |
|---------|----------|
| After launch | Once stores are hydrated (same moment as the main UI appears) |
| Return to foreground | When `AppState` becomes `active` from background/inactive |

**Network:** Automatic sync runs only when the device is connected and the
link is **Wi‑Fi** (or `unknown` on simulators / some dev clients). On cellular,
use **Sync now** in Settings.

**UX:** No success alert. Failures update **last error** on the Link devices
card (same field as manual sync). Successful auto syncs are debounced to at
most once per 60 seconds; manual **Sync now** is never debounced.

Implementation: `components/FamilySyncOnForeground.tsx`,
`lib/sync/auto-family-sync.ts`.

## Privacy

See `docs/privacy.html`. Sync stores family-entered content on our servers
when enabled; default builds without Link devices do not send family data.

## Roadmap (not in Phase 1)

- Client-side E2E encryption (passphrase never sent to server)
- Upload journal voice / challenge photos to blob storage