# Faith & Family 🏡✝️

A warm, family-friendly Bible app for reading, talking, and praying through
the whole Bible in a year — together. Built with Expo (managed workflow),
TypeScript, and expo-router. Family data is **local-first** (Zustand +
AsyncStorage). Optional **Link devices** sync and Stripe donations use HTTPS
API routes on Vercel — see `docs/device-sync.md` and `docs/privacy.html`.

## Running the app

```bash
npm install
npx expo start
```

Then scan the QR code with **Expo Go** on iOS or Android (or press `i` / `a`
for a simulator).

Quality checks:

```bash
npm run lint        # ESLint (expo config + prettier)
npx tsc --noEmit    # TypeScript
npm test            # Jest unit tests (streak/date math, content integrity, i18n)
```

## Internationalization (i18n)

Faith & Family ships with **English** and **Spanish** UI and bundled content.

| Piece | Location | Notes |
| --- | --- | --- |
| UI strings | `locales/en.json`, `locales/es.json` | Nested keys; `t('section.key')` via `useTranslation()` |
| Runtime | `i18n/index.ts`, `i18n/context.tsx` | `expo-localization` for device default; English fallback |
| Language picker | Onboarding + Settings | `device` (follow phone), `en`, or `es` — stored in `ff-settings` |
| Devotionals / prayers | `content/*.es.json` | Full Spanish bundles; fallback to EN if a field is missing |
| Reading plan | `content/reading-plan.es.json` | Overlay for `kidSummary`, `teachingPoint`, `parentNotes` |
| Guidance | `content/guidance-topics.es.json` | Translated names, keywords (for search), notes, verse text |
| Seasonal | `content/seasonal/advent.es.json` | Advent overlay copy |
| Content accessors | `lib/content.ts` | `getDevotional(day)`, `getPrayer(day)`, etc. respect active locale |

Regenerate Spanish content from English sources:

```bash
node scripts/generate-spanish-content.js
```

The script uses machine translation (MyMemory + Google Translate fallback) with
checkpoint resume. Output should be human-reviewed before a major release.

## Device builds (EAS)

Expo Go is great for development, but **scheduled daily reminders do not fire
inside Expo Go on Android** — they need a real build. `eas.json` ships with
three profiles:

```bash
npm i -g eas-cli && eas login   # one-time, free Expo account
npm run build:dev               # development build (install + use with the dev server)
npm run build:preview           # internal-distribution build for family testers
eas build --profile production  # store-ready build
```

## What's inside

| Feature | Where | Notes |
| --- | --- | --- |
| **Today dashboard** | `app/(tabs)/index.tsx` | Time-aware "Up next" hero, three rhythm slots, per-slot streaks, parent prep, catch-up banner, Advent overlay, weekly recap link |
| **Guided rhythm flow** | `app/rhythm/[slot].tsx` | Morning / dinner / bedtime guided flows with completion celebration |
| **Daily Readings** | `app/day/[day]/reading.tsx` | WEB text from bible-api.com with permanent on-device caching, kid recap, text size, read-aloud (expo-speech), mark complete |
| **Reading Plan list** | `app/(tabs)/plan.tsx` | All 365 days, catch up on missed days |
| **Devotionals** | `app/day/[day]/devotional.tsx` | Anchor verse, reflection, tiered tap-to-reveal questions, family challenge |
| **Family Prayers** | `app/day/[day]/prayer.tsx` | Read-aloud layout, fill-in-the-blank moments, prayer mode |
| **Prayer list** | `app/prayer-list.tsx` | Requests + Answered Prayers history |
| **Scripture Guidance** | `app/(tabs)/guidance.tsx`, `app/guidance/[id].tsx` | fuse.js fuzzy search over 64 curated topics, browse grid, verse cards with favorite/copy/share |
| **Favorites** | `app/(tabs)/favorites.tsx` | Saved verses |
| **Family Journal** | `app/journal.tsx` | One line a day — a keepsake of the family's year in the Word |
| **Memory verse** | Today screen | Weekly verse with "we practiced it" tracking |
| **Celebrations** | `components/Confetti.tsx`, `lib/celebrate.ts` | Haptics + confetti on completions, streak milestones, answered prayers |
| **Onboarding** | `app/onboarding.tsx` | Family name, children, three-rhythm reminders (7am/6pm/8pm presets), plan start date |
| **Settings** | `app/(tabs)/settings.tsx` | Rhythm reminders, children, backup import/export, keepsake, seasonal toggle, offline download |
| **Weekly recap** | `app/recap.tsx` | Sunday summary of readings, themes, journal, answered prayers; share with grandparents; printable weekly sheet |
| **Vacation / travel mode** | `app/(tabs)/settings.tsx` | Pause reminders, freeze streaks, suppress catch-up guilt while away |
| **Kid question log** | `app/kid-questions.tsx`, reading + devotional screens | Quick capture of children's questions; list view from Today |
| **Background read-aloud** | `app/day/[day]/reading.tsx`, `lib/audio-session.ts` | Read-aloud continues when app backgrounds (expo-audio session) |
| **Book milestones** | `components/BookMilestoneBadge.tsx`, Settings | Celebration when a whole Bible book is finished |
| **Tap-along prayer** | `app/day/[day]/prayer.tsx` | Kids tap when ready — per-child buttons when configured |
| **Voice note journal** | `app/journal.tsx` | Text or voice journal entries with playback |
| **Family challenge capture** | `app/day/[day]/devotional.tsx` | Optional note + photo after completing the family challenge |
| **Sunday bridge** | `components/SundayBridgeCard.tsx` | Capture what you heard at church; surfaces in weekly recap |
| **Printable weekly sheet** | `lib/weekly-sheet.ts`, recap + Today | HTML/text sheet with readings, memory verse, prayer theme |
| **Proactive Guidance** | `components/ProactiveGuidanceCard.tsx` | Related Scripture Guidance card on Today and reading screens |
| **Discipling tips (days 1–14)** | `components/DisciplingTipBanner.tsx` | Collapsible first-time tips on Today; dismissible per tip |

## Project structure

```
app/          expo-router routes (file-based navigation)
components/   custom component library (AppText, Card, AppButton, …)
content/      bundled JSON content — generated, see below
lib/          utilities & hooks (bible api client, dates, search, theme context)
store/        zustand stores persisted to AsyncStorage
theme/        palette, typography, spacing tokens
scripts/      node generators that produce content/*.json
```

## Content pipeline

All app content is bundled JSON in `content/`, produced by plain-Node
generators in `scripts/`. Verse text is fetched **once at generation time**
from [bible-api.com](https://bible-api.com) in the public-domain **World
English Bible (WEB)** translation and cached in `scripts/.cache/verses.json`,
so regenerating is fast and the app itself ships with the text it needs.

| File | Generator | Shape |
| --- | --- | --- |
| `content/reading-plan.json` | `scripts/generate-reading-plan.js` | 365 days × `{ day, passages[{reference, apiQueries[], track}], kidSummary }`. Two tracks: OT story (2–3 chapters) + NT/Psalms/Proverbs portion. Every one of the Bible's 1,189 chapters appears exactly once (validated). |
| `content/devotionals.json` | `scripts/generate-devotionals.js` | 365 × `{ day, title, theme, scripture{reference,text}, reflection, questions[{audience: little\|older, question}], familyChallenge }`. Assembled from 20 hand-written themes in `scripts/data/devotional-themes-*.js`. |
| `content/prayers.json` | `scripts/generate-prayers.js` | 365 × `{ day, theme, title, lines[], togetherLine }`. Lines containing `______` are fill-in-the-blank moments. From 14 themes in `scripts/data/prayer-themes.js`. |
| `content/guidance-topics.json` | `scripts/generate-guidance.js` | 64 topics × `{ id, name, category, keywords[], note, verses[{reference,text}] }` across 16 life categories. Hand-curated in `scripts/data/guidance-topics-*.js`. |

To expand the content, edit the data files in `scripts/data/` and re-run the
matching generator:

```bash
node scripts/generate-reading-plan.js
node scripts/generate-devotionals.js
node scripts/generate-prayers.js
node scripts/generate-guidance.js
```

Each generator validates its output (counts, word ranges, no duplicate
chapters, fill-in-the-blank presence, …) before writing.

## Optional Link devices sync

Server routes live under `api/sync/` and use Neon (`NEON_DATABASE_URL` on
Vercel; locally `neon deploy` writes `DATABASE_URL` — see `.env.example`).
Vercel runs `npm run vercel-build` (TypeScript + Jest) and deploys a minimal
`public/` placeholder alongside `api/` serverless routes.
The app shows **Link devices** in Settings only when
`EXPO_PUBLIC_SYNC_API_URL` (or the donations API URL) is configured.

Local Neon: `neon init` → `neon deploy` (populates `.env.local`). Run the SQL in
`api/sync/migrations/001_init.sql` once on the branch. `npm run test:sync-e2e`
smoke-tests `POST /api/sync/family/create` logic against the database.

Operator checklist: `docs/device-sync.md`.

## Vercel hosting (API + static pages)

Production deployment: **https://faithnfamily.vercel.app**

| What | Where |
| --- | --- |
| Privacy, terms & support HTML (canonical) | `docs/privacy.html`, `docs/terms.html`, `docs/support.html` |
| Served on Vercel | `/privacy.html`, `/terms.html`, `/support.html` (copied in `npm run vercel-build`) |
| API routes | `api/` → `/api/*` (sync, donations, Stripe webhook) |
| Site root | `public/index.html` |

Set `EXPO_PUBLIC_SYNC_API_URL` and `EXPO_PUBLIC_DONATIONS_API_URL` to
`https://faithnfamily.vercel.app` (no trailing slash) for production builds.

**GitHub Pages:** If the repo previously published from `/docs`, disable it in
**Settings → Pages** so store listings and redirects use Vercel only. Old
GitHub Pages paths like `/family-and-faith/privacy.html` redirect to the new
URLs via `vercel.json`.

## Bible text at runtime

The daily reading screen fetches chapter text from bible-api.com (WEB, one
chapter per request) through `lib/bible.ts`, which caches every chapter
permanently in AsyncStorage — so each day's reading needs the network only
the first time, then works fully offline.

## Design notes

- **Palette** (`theme/colors.ts`): soft creams, warm golds, gentle blues and
  greens — light and dark mode both stay warm.
- **Type** (`theme/typography.ts`): Lora (serif) for scripture and display,
  Nunito (rounded sans) for UI. A user text-size setting scales all reading
  text; system font scaling (dynamic type) is also respected.
- **Accessibility**: 48pt minimum touch targets, screen-reader labels and
  hints on interactive elements, progress bars expose accessibility values.

## License

Code: MIT. Scripture: World English Bible (public domain). Devotional,
prayer, and guidance content: written for this project — share freely.
