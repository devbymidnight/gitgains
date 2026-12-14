# GitGains — proposed data, privacy and calculation contract

Status: revision 2 full-MVP specification under the approved architecture and roadmap. Companion to [MVP-PLAN.md](MVP-PLAN.md). All examples are synthetic. The early POC implements only the subset below; the rest remains a specification, not supported runtime behavior.

### Implemented POC subset (11 December 2026)

`src/core/schema.ts` supports the private version-1 envelope, workout dates/categories, preferences and private bodyweight backup observations. Unimplemented exercise/record/milestone collections must be empty. Only `statistics` with `total-workouts` can be published; all other personal disclosures are rejected. Default sharing is off. Imported backups reset sharing to off in the UI after explicit replacement review.

The public snapshot requires exactly renderer version `0.1.0`, a valid as-of date, one of three themes, border visibility and one count metric. It has no username, raw workout history, category labels, bodyweight or arbitrary display strings. Unsupported fields/versions fail closed. Browser and Node use the same schema and renderer; the template contains a reproducibly generated bundle with Zod notices. This does not introduce a separate configuration dialect or mandatory general-purpose CLI.

Public preview/export consent is tied to the exact snapshot JSON. Changed public output requires renewed review. Copy/download is labelled pending, and public GitHub verification checks SVG bytes at a resolved commit separately from visible cache freshness. Current public-file verification does not establish a successful workflow run or prove the browser's image cache has refreshed.

## 1. Document families and versions

Use JSON only for MVP. Author the runtime schema once in Zod, infer TypeScript types from it and publish generated JSON Schema for editors. JSON Schema covers shape; cross-record uniqueness, calendar validity, referential integrity and privacy invariants also require shared semantic validation. Share validators between the browser and small Node workflow adapter; a standalone CLI is deferred.

| Family | Discriminator | Purpose | Allowed publication |
|---|---|---|---|
| Private editable configuration | `kind: "gitgains-private"`, `schemaVersion: 1` | Full preferences, workouts, PR observations, bodyweight, milestones, widget/privacy settings | Local file/IndexedDB only by default |
| Public render snapshot | `kind: "gitgains-public-snapshot"`, `schemaVersion: 1` | Only approved computed fields needed by SVGs; leading single-file input for workflow rendering | Safe to publish after explicit preview; does not reconstruct private history or require public raw records |
| Optional public source configuration | `kind: "gitgains-public-source"`, `schemaVersion: 1` | Explicitly public source records for Action regeneration | Every field in the file is public; visibility switches cannot make committed data private |
| Local application state | IndexedDB format version, separate from configuration | Onboarding step, revision, backup reminders, publish/verification receipts | Never included in public output |

`schemaVersion` versions document structure. `rulesVersion` versions calculation semantics and lives in configuration/snapshots. `rendererVersion` identifies the rendering implementation in public snapshots/manifests. Application version is separate. Unsupported future schema or rules versions produce a useful error without modifying local data. Changes to badge thresholds require a new rules version and visible migration note, not silently changed historical results.

### Early proof-of-concept subset

Implement only the slice needed to log a workout date locally, calculate total workouts, explicitly select that total and render one real statistics SVG. Reuse the private document envelope with empty unused collections and the public snapshot shape below. The prototype can reject unsupported record/widget features clearly; it must not pretend to implement the entire v1 contract or become a released partial validator. Include a synthetic private bodyweight value as a negative disclosure fixture, even though no bodyweight UI is needed yet.

Keep all tested-slice protections from the start: IndexedDB save status, bounded validation, escaping, private-default selection, exact public preview, version checks and no browser token. The minimal Node adapter accepts only a public snapshot. The early comparison tests direct SVG upload against committing that snapshot to a template workflow, with three updates across two sessions. Full exercise/achievement validation and all six renderers follow only after the update-experience gate passes. No full CLI, migration framework or all-feature dashboard is needed for this proof.

### Primitive rules

| Type | Definition |
|---|---|
| ID | Stable ASCII identifier, 1–64 characters, letters/digits/underscore/hyphen; unique within its collection |
| Date | Real Gregorian `YYYY-MM-DD`; validate month length/leap years; supported 1900-01-01 through supplied local today for completed observations |
| Timestamp | UTC ISO timestamp for private UI state only; no timestamp needed to order gym records |
| Label | Plain Unicode text, trimmed, NFC-normalized; exercise/category ≤80 characters, milestone ≤120; reject XML-invalid controls and directional override controls |
| Weight | Positive integer grams, maximum 2,000,000; context additional load may be zero; these are technical limits, not recommended training limits |
| Repetitions | Integer 1–10,000 |
| Duration | Integer milliseconds 1–86,400,000; UI defaults to seconds and permits millisecond precision only if meaningful |
| Timezone | Valid IANA timezone from supported runtime data; must be checked explicitly, not accepted as arbitrary text |
| Percent | Computed number, rounded to one decimal for display; not stored as editable source data |

File limit: 5 MiB before parsing. Total activity/record/bodyweight/milestone rows ≤20,000; custom categories ≤50; exercises ≤200; record series ≤500; widget selections ≤6, one instance per kind for MVP. Set a maximum nesting depth of 12 and fail clearly on unsupported shapes. Strict objects reject unknown properties, including prototype-related keys. No comments, executable expressions, URLs to remote data, plugins, embedded SVG, or remote schema fetching. An optional `$schema` string may equal the documented schema URL; it is editor guidance, never an instruction to fetch.

## 2. Private configuration contract

Required root fields: `kind`, `schemaVersion`, `rulesVersion`, `profile`, `preferences`, `categories`, `exercises`, `recordSeries`, `workouts`, `records`, `bodyweight`, `milestones`, `widgets`, `privacy`. Arrays may be empty. Every record has an ID; source dates express what the user says happened, not when it was entered.

| Object / field | Shape and semantics |
|---|---|
| `profile.githubUsername` | Bounded string or null; reject URL syntax, whitespace and path separators; validate GitHub-style login syntax locally and treat the API as authority for existence/canonical casing; no authentication assertion |
| `preferences.weightUnit` | `kg` or `lb`; applies to weights and bodyweight display |
| `preferences.timeZone` | Confirmed IANA timezone; used to resolve today, never to reinterpret already saved date-only values |
| `preferences.weekStartsOn` | Literal `monday` for rules v1; avoids per-user streak semantics |
| `preferences.categoryIds` | Selected default categories; distinct existing IDs |
| `preferences.exerciseIds` | Selected default exercises; distinct existing IDs |
| `categories[]` | `{id, label}`; built-ins suggested: push, pull, legs, upper, lower, full-body, calisthenics; user may define a gym category |
| `exercises[]` | `{id, label, builtinKey}`; `builtinKey` is null for custom or a catalog key such as `bench-press-barbell`, `squat-barbell`, `deadlift-barbell`, `pull-up-strict`, `dip-strict`; validate canonical built-in definitions |
| `recordSeries[]` | Typed comparison definition described below; one exercise can have several contexts, such as a one-rep and five-rep bench record |
| `workouts[]` | `{id, date, categoryIds}`; completed sessions only, no set arrays; categories distinct; one session may have several categories |
| `records[]` | `{id, date, seriesId, value}`; value type derives from series; history consists of observations, not trusted precomputed PR flags |
| `bodyweight[]` | `{id, date, weightGrams}`; at most one observation per date; editing replaces that date's value |
| `milestones[]` | `{id, title, kind, status, achievedDate}`; kind is `custom`, `first-pull-up` or `first-muscle-up`; status planned/achieved; date required iff achieved, otherwise null |
| `widgets` | `{theme, border, enabled, statistics, personalRecords, progression, heatmap}`; detailed settings below |
| `privacy` | Explicit public allowlists described in §5; no personal fields public by default |

Do not store birthdate, sex, location, photos, health diagnoses, exercise videos or private freeform notes in MVP. They are unnecessary for gym widgets. Category names and custom milestone titles still count as personal information. Do not copy all user labels to public exports automatically.

### Record series: compare like with like

Three discriminated series shapes cover the required measurement types:

| `metric` | Required context | Observation `value` | Example |
|---|---|---|---|
| `load-for-reps` | `exerciseId`, `repetitions`, `loadKind: external-total/additional` | `{weightGrams}`; positive for external-total, zero allowed for additional | Bench 100 kg × 5; weighted dip +20 kg × 5 |
| `reps-at-load` | `exerciseId`, `loadKind: external-total/additional`, `loadGrams` | `{repetitions}` | Pull-up, no additional load, 10 reps; bench at 60 kg, 12 reps |
| `hold-at-load` | `exerciseId`, `additionalWeightGrams` | `{durationMs}` | Bodyweight L-sit, 30 seconds; weighted hold at +5 kg |

Every series also has `id` and `label`. `external-total` means the complete external load, including the bar where applicable; it never includes the user's bodyweight. Dumbbell conventions must be explicit in the custom exercise label/context, such as “per hand,” and remain distinct exercise IDs. `additional` means load added to bodyweight. Unweighted repetitions use `additional` with zero load. Weighted pull-ups are separate from unweighted repetitions.

Built-in strict pull-ups/dips accept additional-load contexts; canonical barbell lifts use external-total contexts. Assisted repetitions, partial-range variants and different equipment must be separate custom exercises. No subtraction of assistance, bodyweight-dependent total-load comparisons, or estimated 1RM in v1. A custom exercise whose label says “bench press” does not qualify as the canonical barbell bench for badges.

Series comparison identity is exercise ID + metric + fixed context. Reject duplicate equivalent series; changing metric/context after observations exist creates a new series or requires explicit reassignment with preview. Exercise label edits do not change series identity. Deleting a referenced category/exercise/series must be blocked until references are reassigned or explicitly removed; never leave orphaned history.

### Units and numeric stability

Store weights in integer grams. Convert kg input by multiplying by 1,000. Convert lb by multiplying by 453.59237 and rounding once to the nearest gram. Treat input decimals as bounded decimal strings during parsing to avoid accidental binary-floating-point artifacts; reject non-finite, negative and out-of-range values. Display conversions never rewrite stored values. Show sufficient input precision on editing to avoid accidental rounding changes; unit toggles alone must preserve data.

Display weight typically to 1–2 decimals in the selected unit, with the original canonical gram value used for comparison. When displayed values round equal, avoid misleading “+0” progress: show “<0.01 kg” or an appropriate unit precision. Badge thresholds use canonical integers, not displayed rounded labels. A 100 kg threshold means at least 100,000 stored grams; gram rounding is the documented precision boundary.

### Widget settings

`theme`: `github-dark`, `github-light`, `midnight`. `border`: boolean. `enabled`: distinct values from `heatmap`, `statistics`, `personal-records`, `progression`, `streak`, `achievements`.

`statistics.metrics`: selected metric IDs from `total-workouts`, `this-week-workouts`, `this-month-workouts`, `active-weeks`, `consistency`, `bodyweight-latest`, `bodyweight-change`, `milestones`. `personalRecords.seriesIds`: up to six ordered selected series. `progression.seriesId`: existing series or null. `heatmap.year`: integer valid calendar year. Data outside the selected year may still contribute to separately approved lifetime metrics.

Widget selection affects layout, not consent. Enabling a widget with unauthorized fields displays an explanation or an empty public state. It must not enable those privacy fields implicitly. Conversely, turning a widget off stops its new export but does not delete already uploaded files.

### Minimal private example

This example deliberately has a private bodyweight observation and no public selections:

```json
{
  "kind": "gitgains-private",
  "schemaVersion": 1,
  "rulesVersion": 1,
  "profile": { "githubUsername": "example-developer" },
  "preferences": {
    "weightUnit": "kg",
    "timeZone": "Europe/Chisinau",
    "weekStartsOn": "monday",
    "categoryIds": ["push"],
    "exerciseIds": ["bench"]
  },
  "categories": [{ "id": "push", "label": "Push" }],
  "exercises": [{ "id": "bench", "label": "Barbell bench press", "builtinKey": "bench-press-barbell" }],
  "recordSeries": [{
    "id": "bench-five",
    "label": "Bench press, 5 reps",
    "exerciseId": "bench",
    "metric": "load-for-reps",
    "repetitions": 5,
    "loadKind": "external-total"
  }],
  "workouts": [{ "id": "workout-1", "date": "2026-12-10", "categoryIds": ["push"] }],
  "records": [{ "id": "record-1", "date": "2026-12-10", "seriesId": "bench-five", "value": { "weightGrams": 80000 } }],
  "bodyweight": [{ "id": "bodyweight-1", "date": "2026-12-10", "weightGrams": 78000 }],
  "milestones": [],
  "widgets": {
    "theme": "midnight",
    "border": true,
    "enabled": ["statistics"],
    "statistics": { "metrics": ["total-workouts"] },
    "personalRecords": { "seriesIds": [] },
    "progression": { "seriesId": null },
    "heatmap": { "year": 2026 }
  },
  "privacy": {
    "showUsername": false,
    "activity": { "metrics": [], "heatmapYears": [], "categories": false },
    "records": [],
    "bodyweight": { "latest": false, "change": false, "history": false, "dates": false },
    "milestoneIds": [],
    "achievementIds": [],
    "showAchievementDates": false
  }
}
```

## 3. Calendar, workout statistics and consistency rules

All computation receives explicit `asOfDate`, rules version and validated document. Browser resolves as-of using the confirmed timezone. Snapshot-mode Actions preserve the snapshot date and computed results exactly; only later optional source-mode calculation resolves a new date from the approved timezone or supplied date. Pure functions never call `Date.now()`. Persist workout dates as calendar dates, not UTC midnight strings. Use audited calendar arithmetic without locale-dependent string parsing; test DST and year boundaries. Only observations on/before as-of contribute.

| Statistic | Rules v1 definition |
|---|---|
| Total workouts | Count unique session IDs through as-of; multiple legitimate sessions on a day allowed |
| Active day | At least one completed session on that date; multiple sessions do not increase consistency or heatmap intensity |
| This week | Monday through as-of within the current calendar week |
| This month | First calendar date of the current month through as-of |
| Weekly/monthly history | Bucket sessions by Monday week-start date / year-month, retaining explicit empty buckets |
| Category totals | A multi-category session contributes once to each selected category; label these as overlapping counts, never sum them into total sessions |
| Heatmap | Selected calendar year, Monday-based rows/columns, pads outside year; active/inactive; future dates neutral, not missed workouts |
| Active week | At least one active day during a Monday–Sunday week |
| Active weeks | Count of distinct active Monday-based weeks through as-of, including current week if active |
| Longest streak | Largest consecutive active-week run through as-of, including current week if already active |
| Current streak | If current week active, count the run ending there. Otherwise count the run ending last week and label current week “In progress.” If last week inactive, zero |
| Consistency | Active weeks / eligible completed weeks in the last 12 completed weeks, as a percentage |
| Eligible completed weeks | Weeks after the first workout's week and before current week, capped at the last 12; exclude the initial partial week and current partial week |
| No completed-week denominator | Show “Not enough history yet,” not 0% or 100% |

Examples: three active weeks followed by a current Wednesday with no workout still show a three-week run “In progress.” If that week finishes inactive, the following Monday shows zero. One workout in each week is sufficient; extra workouts do not produce extra weekly credit. A user logging only today gets one workout, one current active week, and no consistency percentage yet.

The fixed weekly consistency metric is a display rule, not a medical recommendation or prescribed schedule. Rest days receive no failure messaging. Warn before duplicate-looking sessions on the same date/categories; allow explicit confirmation for legitimate double sessions. Reject duplicate IDs on import. Do not prevent honest multiple sessions just to stop gaming: records are self-reported, not competition data.

Changing timezone changes the meaning of “today” going forward, not saved historical dates. Edits, deletions and backfilled activity recompute affected statistics and badges. No irreversible streak ledger or external badge database.

## 4. PR progression and achievement specification

For each comparison series, sort by date then stable ID. Collapse multiple observations on one date to that date's greatest value for progression/PR-improvement counting. The first daily best establishes baseline; it is not an improvement. Each later daily best strictly greater than all earlier values counts as one improvement. Ties and regressions do not count. Keep non-PR observations in private history; an edit is a correction, not an additional improvement event.

Best PR is the maximum value, with earliest achieving date on ties. Progression displays the running best, not a fabricated smooth trend. Compare first baseline with best through as-of: absolute delta and `(best - baseline) / baseline × 100` when baseline >0; if a permitted series starts at zero added load, percent is “N/A” and absolute progress remains valid. Never compare across series, add kg to reps, or infer total training volume from PRs.

Bodyweight history has its own chronological chart, with latest-minus-first absolute/percentage change in a selected interval. It is not a PR, badge input or “better/worse” score. No weight-loss or weight-gain achievement. Missing history produces “Not enough data.”

### Gym achievements, rulesVersion 1

| Stable badge ID / name | Exact condition | Unlock date |
|---|---|---|
| `initial-commit` — Initial Commit | At least one completed workout | Earliest workout date |
| `pull-request` — Pull Request | A canonical strict pull-up observation with ≥1 rep at nonnegative additional load, or ≥1 rep in a load-for-reps observation; alternatively an achieved typed `first-pull-up` milestone | Earliest qualifying observation/milestone date |
| `heavy-build` — Heavy Build | Canonical barbell bench press with ≥100,000 g external-total load and ≥1 rep, from either load-for-reps or reps-at-load series | Earliest qualifying record date |
| `on-fire` — On Fire | Four consecutive active weeks | First workout date in the fourth week of the earliest qualifying run |
| `production-ready` — Production Ready | At least 100 completed workout sessions | Date of the 100th session in stable chronological order |
| `new-release` — New Release | Ten strict PR improvements across all comparable series; first observation excluded; maximum one per series/day | Date of the tenth improvement; sort same-day ties by series ID |
| `long-term-support` — Long-Term Support | At least 26 active weeks within a 30-completed-week window whose first week is no earlier than the first workout's week | Sunday ending the earliest qualifying fully completed window |

For Long-Term Support, evaluate completed windows only. The first workout week may count as active for this lifetime badge even though excluded from the percentage denominator; the badge measures participation over 30 calendar weeks, not a proportional score. Once a historical qualifying window exists, normal later inactivity does not revoke the badge. Data deletion/correction can revoke it because source evidence no longer meets the rule.

Achievements are recomputed from facts, not accepted from an import's claimed unlock list. Derived output includes `id`, rules version and computed date; any evidence IDs stay local. Category text, custom exercise names and milestone titles never trigger badge rules. Built-in typed milestones are still user assertions. A first muscle-up milestone appears as a user milestone; it does not invent an eighth gym badge.

Local onboarding badge: `profile-ready` — Profile Ready. Unlock when the recorded onboarding state has an approved public artifact set, installation is either verified or explicitly marked complete by the user, and completion has been reached. Its verification level is shown locally. It is a product-completion badge, not a fitness achievement, and is omitted from public achievement collections in MVP. Skipping publication does not unlock it; the user can still use the dashboard.

After import, summarize newly met badges once. Keep “already announced” state separately so reopening the app does not replay celebrations. Recalculation may remove a badge after a correction; explain that change instead of retaining false history. Reusing these names does not imply affiliation with GitHub. All exported collections label achievements as self-reported GitGains achievements.

### Required computation fixtures

| Fixture | Expected outcome |
|---|---|
| Bench 80 kg ×5, 85 kg ×5, 85 kg ×5 | One improvement; delta +5 kg / +6.25% before display rounding |
| Bench 100 kg ×1 and 90 kg ×5 | Two independent baselines; no cross-context improvement; Heavy Build qualifies |
| Pull-ups 8 unweighted and 5 at +10 kg | Different series; no claim that 8→5 is regression |
| Same-day series values 80, 85, 90 after earlier 75 | One daily improvement, best 90 |
| 99.999 kg barbell bench displayed rounded to 100.00 | Does not qualify for Heavy Build |
| Empty data | No gym achievements, no synthetic activity, no division by zero |
| Four consecutive weeks across December/January | On Fire qualifies regardless of ISO week-number rollover |
| One old active week followed by a blank completed week | Current streak zero; historical longest preserved |
| Delete qualifying bench record | Heavy Build disappears unless another qualifying source remains |
| Add old lower baseline | Recompute progression/improvement count and explain changed history |

## 5. Privacy projection and public schemas

All public selectors default to false/empty, including username, workout dates, records, milestones and badges. Bodyweight gets a separate explicit opt-in even when other metrics are selected. Suggest useful fields in the privacy step, but do not preapprove them.

`privacy.activity.metrics`: allowed IDs `total-workouts`, `this-week-workouts`, `this-month-workouts`, `active-weeks`, `consistency`, `current-streak`, `longest-streak`. `heatmapYears`: explicitly approved years. `categories`: whether approved activity output may include category labels/counts.

`privacy.records[]`: `{seriesId, best, bestDate, progression, progressionDates, delta}` with booleans. A public best needs exercise/context label and unit; the dialog explains that these are part of the selected metric. A dated line chart requires `progression` and `progressionDates`; otherwise provide a non-dated best/delta display or disable the chart with an explanation. A best date alone does not grant source history.

`privacy.bodyweight`: booleans `latest`, `change`, `history`, `dates`. MVP overview can show explicitly approved latest/change; private chart is always available locally. Public history is only used if the user explicitly chooses public-source export; there is no hidden seventh widget. Explain baseline inference if both latest and change are published. Raw bodyweight history export requires both history and dates, plus public-source consent.

`privacy.milestoneIds`: selected achieved milestone IDs; selecting one approves its title and achieved date, shown in a disclosure preview. `achievementIds`: individually approved computed badges. `showAchievementDates`: optional dates; a badge can reveal a threshold or consistency history without exact values. `showUsername`: whether to put the identifier in assets; repository ownership already exposes a GitHub association outside the application's control.

### Public render snapshot

Required root: `kind`, `schemaVersion`, `rulesVersion`, `rendererVersion`, `asOfDate`, `theme`, `border`, `widgets`. Optional `username` only with consent. Each entry in `widgets` is a discriminated public model:

| `kind` | Allowed payload fields |
|---|---|
| `heatmap` | `year`, list of `{date, active}` for approved dates; range labels computed from that year |
| `statistics` | `metrics`: approved `{id, value, unit?, label, periodStart?, periodEnd?}`; missing values omitted; optional approved milestone `{title, achievedDate}` summaries |
| `personal-records` | `rows`: approved `{exerciseLabel, contextLabel, value, unit, achievedDate?}`; no private record or series IDs |
| `progression` | `exerciseLabel`, `contextLabel`, `unit`, approved `{date, value}` running-best points; optional `absoluteChange`, `percentChange` |
| `streak` | Approved `currentWeeks?`, `longestWeeks?`, `currentWeekState?`; state only with currentWeeks consent |
| `achievements` | List of approved `{id, unlockedDate?}`; names/artwork come from fixed renderer catalog |

Rendered strings such as exercise labels are still escaped at the output boundary. Do not use a generic “extra metadata” object. Hidden fields are absent, not null placeholders, hidden SVG nodes, comments, `data-*` attributes or CSS. Do not emit private source hashes: hashing low-entropy values such as weight can still disclose information through guessing. Public hashes cover only the approved public bytes.

Example after approving only the total-workouts metric:

```json
{
  "kind": "gitgains-public-snapshot",
  "schemaVersion": 1,
  "rulesVersion": 1,
  "rendererVersion": "1.0.0",
  "asOfDate": "2026-12-11",
  "theme": "midnight",
  "border": true,
  "widgets": [{
    "kind": "statistics",
    "metrics": [{ "id": "total-workouts", "value": 1, "label": "Workouts" }]
  }]
}
```

This snapshot contains neither bodyweight nor workout dates nor record history. It cannot restore the original private configuration, and the UI must not describe it as a backup.

### Snapshot publication and recurring updates

The recommended prototype file is `gitgains/public.json`, containing this public snapshot family, not a fourth document format. The user explicitly reviews and copies/downloads it; GitHub's signed-in editor or upload flow accepts one commit; a path-filtered workflow renders fixed `gitgains/*.svg` paths. One payload can contain all six widgets. Source history stays local unless a separate public-source export is chosen. Do not send JSON values in editor URLs, issue bodies, analytics or runtime error reports.

Distinguish two operations:

- **Render snapshot:** validate approved computed values, escape text, preserve `asOfDate`, render using the declared supported renderer version. The Action cannot independently verify private-derived badge claims; they remain self-reported, just like exported assets. Do not recalculate badges from absent history or update freshness on a schedule.
- **Recalculate public source (optional later):** validate explicitly public source rows, run the shared calculations, project approved output and render. It may have a different result from private data. Never accept claimed snapshot badge IDs as source evidence.

The snapshot's `rendererVersion` is a compatibility check, not an instruction to fetch/run code. The workflow pins trusted generator code independently and rejects a mismatch while preserving the previous assets. Browser and Action parity tests use the same release. On a website upgrade, inspect the installed generator version via a bounded public read when available; show an actionable one-time upgrade notice and direct SVG fallback rather than silently publishing different bytes. Multiple historical renderer bundles are not required for MVP. Measure upgrade effort during the pilot and document the support window before launch.

Keep privacy selectors locally for convenience; they are not standing authorization to publish future values. On “Update widgets,” show the exact output plus concise added/changed/removed disclosures. New fields or a broader heatmap interval require explicit selection; bodyweight still requires separate consent. One confirmation covers the reviewed payload rather than repeating one dialog per metric. Copying is deliberate; logging a workout does not automatically copy, transmit or publish anything. Batch publication is supported without rewriting dates or artificially multiplying commits.

Track publication status locally: saved → public changes pending → copied/downloaded → submitted by user (unverified) → snapshot found → assets pending → assets verified. Record failures separately; the last verified version stays visible. Store target repository/branch, a digest of canonical validated public snapshot JSON, expected SVG byte hashes, source commit when observed, renderer version and check time. These records are local UI state, not public fitness history. A source-file match or successful workflow alone cannot mark SVGs verified; fetch the actual assets. A later local edit cannot make an earlier remote result look current. Refreshing `asOfDate` creates a new reviewed snapshot, never a covert alteration of the one awaiting publication.

Before an Action writes, ensure the source snapshot still matches the revision it rendered. If it changed, abort/retry on the latest source rather than overwrite newer assets. Emit only known output paths and remove obsolete GitGains-owned assets from the current branch when explicitly previewed in the update; never delete unrelated files. Direct-upload users receive matching removal instructions. Removal does not erase Git history, caches, clones or screenshots. If Actions are disabled, blocked by branch policy or incompatible, display an honest pending/error state and retain the direct-upload fallback. No personal token prompt or permission bypass.

### Optional public source configuration

Required roots: `kind`, `schemaVersion`, `rulesVersion`, `preferences`, `categories`, `exercises`, `recordSeries`, `workouts`, `records`, `bodyweight`, `milestones`, `widgets`, `privacy`. `profile` is optional and contains only an approved username. Preferences include only units, timezone, Monday week convention and public selection IDs, never local UI state. Arrays contain only explicitly approved source rows and the minimum referenced category/exercise/series definitions. Unneeded arrays are empty.

A source-export review explicitly lists which dates, values, category labels and milestone titles become readable. “Share total workouts” alone does not authorize exporting individual workouts. For a selected computation requiring private inputs, offer two choices: publish an asset snapshot without source history, or explicitly approve the needed source rows. Do not silently include all dependencies or claim the Action can reconstruct private inputs.

That review also includes configuration metadata such as timezone, units and exercise definitions. A timezone can suggest location; it is not harmless merely because it is a preference. Public-source export therefore requires separate approval of that metadata. Asset-only snapshots do not include timezone. If a user chooses UTC for automation, preview the changed as-of boundary without rewriting historical dates.

The optional source-recalculation mode validates the public-source discriminator and refuses a private document. Snapshot mode separately validates the public-snapshot discriminator; the two modes are never conflated. Source mode computes from the published subset only, so totals/achievements may differ from the private dashboard. Show and approve those differences before export. The source schema uses the same item validators as the private document, with stricter publication constraints. In a hand-authored public file, all included rows are public regardless of the `privacy` object's rendering choices; document this prominently. Public-source validation/export need not be implemented before the snapshot POC or mandatory launch path.

Achievements-only asset export can contain approved badge IDs without underlying records. Regenerating those badges from public source requires adequate public evidence; otherwise they must be omitted or published as a fixed snapshot. Avoid accepting editable claimed badge results as equivalent to deterministic regeneration.

## 6. Import, export, recovery and migration

1. Read a user-selected JSON file; do not fetch arbitrary URLs. Enforce size before parsing, structure limits after parsing, then schema and semantic validation.
2. Detect document kind/version. MVP private import restores full editable data. Public render snapshots can be inspected/rendered but cannot replace private history. Public-source import is enabled only with the later optional source mode; it then creates editable data from the published subset with a missing-private-history notice. Until supported, reject that kind clearly without changing local data.
3. Show row counts, date range, units and privacy differences without changing the saved document. Imported privacy settings are preferences to review; they never grant fresh publication approval or mark files published.
4. MVP uses explicit whole-document replacement after backup/confirmation. No ambiguous automatic merge. The user can cancel and retain everything. An empty workspace may import directly after preview. Partial CSV/YAML merges are future scope.
5. Apply migration and validation to a new in-memory object, preserve a recovery snapshot, and write atomically. If migration/storage fails, keep the original and make it exportable.
6. Exports revalidate and serialize with stable field/key ordering. Private export preserves IDs and canonical numbers; public export remaps or omits internal identifiers. A private export/import roundtrip must preserve facts without changing units, dates or achievement results.

Implement migration functions only when an actual persisted version changes; do not build fictitious v0 converters or a migration framework for the POC. When needed, sequential vN-to-vN+1 functions require success/failure fixtures and a recovery snapshot. New privacy fields default off. Never infer consent from missing fields. A schema upgrade should not require uploading data. An older application encountering a newer document must refuse unsafe writes and offer recovery/export instructions; deployment rollback cannot assume reverse migration exists.

Local state includes a revision counter, onboarding stage, last private-backup revision, last exported public artifact hashes, target repository coordinates, verification result/time and achievement-announcement IDs. Keep this out of shared configuration to avoid importing stale publication claims. No access tokens are stored anywhere in the MVP document or local state.

## 7. Contract acceptance gates

- All schema fields above have one validator, documented defaults and a bounded error message that does not dump sensitive content.
- Equivalent browser and Node inputs, versions and as-of date generate byte-identical public models and SVGs.
- Snapshot rendering preserves the approved as-of date and requires no private source history; a schedule cannot manufacture freshness.
- A repeated publish changes one snapshot file and regenerates stable selected widget paths; normal updates do not need README or workflow edits.
- Incompatible versions, stale workflow runs, disabled Actions and failed asset checks never become false verified-publication states.
- Negative disclosure tests inspect every generated byte and filename, not just visible screenshots.
- Changing a private-only field leaves public output unchanged unless it legitimately changes an explicitly approved derived metric; that resulting public change requires another export/review.
- An aggregate-only approval never exports raw source rows; automation requests missing disclosure approval instead of inferring it.
- Future dates, invalid dates, dangling references, duplicate IDs and unsupported metric/value combinations fail before persistence.
- Corrections, backfills and unit switches have defined, tested outcomes; badges remain deterministic and self-reported.
