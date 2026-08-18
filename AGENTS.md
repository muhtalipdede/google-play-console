# google-play-console

Shared Play developer identity and **headed Console automation**. Live profile: [play.google.com/store/apps/dev?id=6862159926694466208](https://play.google.com/store/apps/dev?id=6862159926694466208)

App listing copy, screenshots, and AABs stay in each app folder (`walk-app/`, `quran-app/`). This folder is the umbrella.

| File | Role |
|------|------|
| `PROFILE.md` | Developer page copy, icons, PDS id |
| `APPS.md` | Inventory |
| `scripts/play/constants.ts` | Developer id, support email, website |
| `scripts/play/google-auth.ts` | Publisher API JWT |
| `scripts/play/console-fill.ts` | Playwright App content filler |
| `scripts/play/types.ts` | Questionnaire answer shape |

## App content (Playwright)

One Chrome profile for all apps: `~/.playwright/play-console`.

```bash
cd google-play-console
npm install
npx playwright install chrome

cd ../walk-app
npm run play:console

cd ../quran-app
npm run play:console
```

You complete Google login / 2FA. Answers live in each app’s `scripts/play/console-answers.ts`. Extra flags:

```bash
npm run play:console -- --login-only
npm run play:console -- --keep-open
npm run play:console -- --sections=privacy,ads,iarc,audience,data-safety
```

Does **not** start internal or production rollout. Create-app, Families, tester emails stay manual.

## New app

1. Add a row to `APPS.md`.
2. Keep `scripts/play/listing.ts` in the app (title, descriptions).
3. Add `scripts/play/console-answers.ts` (import types from this folder).
4. Point `play:console` at `../google-play-console/scripts/play/console-fill.ts --answers scripts/play/console-answers.ts`.
5. Reuse `play-service-account.json`; give the service account access on the new Play app. New upload keystore per package.
