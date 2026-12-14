# GitGains

**Track your gym progress like it's Git.** Built by [DevByMidnight](https://github.com/devbymidnight).

GitGains is a privacy-first gym widget project for GitHub profiles. This repository currently contains the **early publishing proof of concept**, not the complete MVP. The target public website is **https://gitgains.github.io/**; ownership and deployment remain to be verified.

## Try the prototype locally

Use Node.js 24 and npm:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000. Log completed workouts, explicitly select the public total, review the SVG and JSON, then download or copy a public update. Workouts are stored in IndexedDB on this browser. Download private backups for recovery; browser storage is not a permanent backup or cross-device sync.

The prototype includes workout add/edit/delete, three widget themes, privacy review, backup import/export and public GitHub file verification. Bodyweight can be retained privately in supported backups; this is not yet a full bodyweight/PR tracking UI. The six-widget MVP and premium onboarding follow only after real profile and repeat-update testing.

## Publish a widget

Follow the [profile package instructions](templates/profile/INSTALL.md). After one-time setup, commit one reviewed `gitgains/public.json`; a pinned GitHub Actions workflow regenerates the SVG. Direct SVG upload is the fallback. No application login, backend, access-token entry or user-installed CLI is needed.

Only explicitly selected public aggregates enter the snapshot. **Never upload a private backup to a public repository.** Published files, earlier commits and cached copies can remain public after you stop sharing locally. GitGains data is self-reported and is not an official GitHub achievement or verified fitness accomplishment.

## Checks and static export

```sh
npm run typecheck
npm run lint
npm test
npm run build:template -- --check
npx playwright install chromium
npm run test:e2e
npm run build
npm run test:export
npm run preview
```

`out/` is the static export; `npm run preview` serves it locally at http://127.0.0.1:4173. Set `GITGAINS_BASE_PATH=/repository-name` when building, checking or previewing a project Pages export; leave it unset for `gitgains.github.io`. No production server routes or secrets are needed. On Windows, use `npm.cmd`/`npx.cmd` if PowerShell blocks their `.ps1` wrappers. Set `NEXT_TELEMETRY_DISABLED=1` to disable Next.js build-tool telemetry; the app adds no analytics.

The shared core is in `src/core`; browser storage/API adapters are in `src/adapters`. The small Node rendering adapter is `scripts/render-public.ts`. Run `npm run build:template` after core/adapter changes and commit the regenerated profile renderer and dependency notices. This adapter is not a general-purpose CLI.

## Direction and contribution

Read the [technical plan](docs/planning/MVP-PLAN.md), [data contract](docs/planning/DATA-CONTRACT.md), [roadmap](docs/planning/IMPLEMENTATION-ROADMAP.md) and [POC status/pilot protocol](docs/planning/POC-STATUS.md). Early feedback should focus on privacy understanding and the effort required for repeated desktop/mobile publishing. Help make the smallest polished gym-widget experience useful to developers worldwide.

Public source hosting, the final README visuals, creator links, premium onboarding and cinematic launch trailer remain launch work. MIT is proposed, pending owner confirmation; no project license has been applied yet.
