# GitGains — MVP technical review and implementation plan

Status: architecture and revised roadmap approved. Early milestone A implementation started on 11 December 2026; the full application remains behind the real-profile and repeat-update pilot gate. Research and publishing documentation checked 11 December 2026. See [POC status and evidence](POC-STATUS.md) for what exists and what remains unverified.

**Target website: https://gitgains.github.io/**

**Track your gym progress like it's Git.** Built by DevByMidnight.

This document, [the data and calculation specification](DATA-CONTRACT.md), and [the implementation backlog](IMPLEMENTATION-ROADMAP.md) form the complete planning package. Full-product examples and directory trees remain proposed work. The approved POC now implements a narrow workout-count slice; it does not imply completion of the full schema, six widgets or public launch.

## 1. Executive decision

Ship a static, local-first gym widget builder with no GitGains account, server, database, or browser access token. Keep fitness data in IndexedDB. Generate six kinds of SVG from an explicitly approved public projection. First prove one real widget on a GitHub profile and test repeated updates with users. Compare direct SVG uploads with a single public snapshot JSON commit that triggers user-owned Actions to render the assets. The snapshot route is the leading recommendation, subject to that early evidence; direct downloads remain the fallback.

Retain Next.js static export, React, TypeScript, Zod, IndexedDB, Tailwind, a small selection of accessible shadcn/ui components, Lucide, Vitest, and Playwright. Start with CSS animations. Use one framework-independent TypeScript core for validation, dates, units, statistics, achievements, privacy projection, SVG rendering, and configuration migration. No monorepo tooling or hosted widget API is needed.

The requested website is the architectural target, not a confirmed available address. It requires control of the `gitgains` GitHub account or organization and the `gitgains/gitgains.github.io` Pages repository. Keep `devbymidnight/gitgains` as the proposed source repository and use a small separate website deployment repository. The website repository can read and build a reviewed, pinned public source commit without a cross-repository write token. Do not silently substitute another hostname if ownership cannot be obtained.

The central product trade-off remains: **no GitGains authentication plus no backend means the website cannot silently write to a user's repository**. GitHub's own signed-in interface handles the user commit. Actions can render an approved public snapshot, without receiving its private source history, or recalculate from separately approved public source configuration. Neither mode can synchronize IndexedDB. Automation should remove repeated asset management, not disguise a manual handoff as automatic sync.

The MVP succeeds when a developer can log progress, understand exactly what becomes public, install a useful widget, and update it repeatedly with little effort and no credential setup. Public launch must also grow recognition of DevByMidnight and invite global developer/community contributions. Premium onboarding, original identity, cinematic product trailer, polished README and confirmed creator attribution are launch requirements, with accessibility and performance preserved.

### Revision 2 decisions

The approved static architecture, gym-only scope and essential security/privacy controls stay intact. The sequence changes: a narrow real-profile proof of concept and initial user tests now precede the full domain engine, six-widget implementation and premium onboarding build. A small repository template plus pinned workflow is prioritized ahead of a standalone CLI. It remains optional for users to enable, while delivery of the validated automation path is a launch requirement unless the early pilot establishes a simpler adequate alternative and the owner accepts that change. Scheduled source recalculation and a Marketplace Action remain optional.

The full CLI, invented legacy migrations, reusable workflow frameworks and extra release bots are not launch requirements. One internal Node rendering entry point is enough for the workflow. Version validation, backup/recovery, safe output, action pinning and least privilege remain mandatory. No source code or workflows are implemented during this revision.

## 2. Existing project and ownership assessment

| Check | Observed result | Consequence |
|---|---|---|
| Local workspace `C:\code\GitGains` | Initially empty and not a Git repository; now contains these three planning documents only; no application or `AGENTS.md` found | Greenfield plan; no application quality, test, or runtime claims are possible |
| `devbymidnight/gitgains` | GitHub connector repository lookup returned 404 | Existence/access and ownership remain unverified; 404 can also mean inaccessible private content |
| `gitgains/gitgains.github.io` | GitHub connector lookup returned 404 | Required deployment repository is not verified |
| `gitgains` and `devbymidnight` profiles; requested website | Web retrieval was unavailable; a direct network lookup did not complete and was stopped | No evidence that either name is claimable or controlled by the requester |
| Connected organization membership | Connector reported no memberships | Does not establish global availability or exclude another account/connection |

GitHub assigns user/organization sites to `<owner>.github.io` from a repository named `<owner>.github.io`. A source repository named `devbymidnight/gitgains` alone does not grant `gitgains.github.io`. A `CNAME` file cannot claim another GitHub-owned account hostname. [GitHub Pages site types](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

Before public setup: verify control of `gitgains`, confirm repository creation rights, and check the exact name in GitHub's signed-in account/organization creation flow. Prefer a GitGains organization administered by DevByMidnight for shared maintenance. If the name is unavailable, the exact-host launch is blocked pending a user decision. Research and local implementation need not depend on resolving the hostname, but public URLs must remain clearly provisional until then.

## 3. Product requirements and validated scope

### Audience and jobs

Primary: a developer who trains at a gym and wants a polished GitHub profile card without operating infrastructure. Secondary: a developer who prefers configuration files and a repository workflow. The product is a gym-progress showcase with lightweight data entry. Creator recognition and welcoming open-source participation are explicit product outcomes, alongside useful widgets; neither requires a social feed or centralized analytics.

| Requirement | Mandatory MVP behavior | Explicit boundary |
|---|---|---|
| Gym activity | Create, edit, delete completed sessions with date and categories; totals, calendar weeks/months, heatmap, consistency | No sets, routines, exercise-by-exercise session logging, or cardio metrics |
| Personal records | Bench, squat, deadlift, pull-ups, dips, weighted and custom gym exercises; typed measurements and history | Comparable record series only; no estimated one-rep max or combined strength score |
| Bodyweight | Optional dated history, private chart, kg/lb display | Private by default; no body composition or health recommendations |
| Milestones | Define planned achievements and mark achieved with a date | Free text is not executable logic; custom goals do not impersonate built-in badges |
| Achievements | Seven deterministic gym badges plus a separate local onboarding badge | Self-reported; no official GitHub artwork, verification claims, rankings, or daily-training incentives |
| Widgets | Heatmap, statistics, personal records, strength progression, weekly streak, achievement collection | Shared layouts; three theme presets; no advanced editor |
| Onboarding | Eight logical stages, skippable optional fields, back navigation, saved progress, public preview and installation guide | Registration never required; installation can be deferred |
| Dashboard | Fast add actions, history, achievements, configuration, import/export, publishing status | No automatic multi-device sync |
| Manual configuration | Documented versioned JSON and browser import/export; validated template/workflow path uses the shared core | Standalone CLI, YAML and arbitrary third-party imports deferred |
| Recurring publishing | Saved target, stable widget paths and one reviewed update payload; prove actual repeat updates early | No README edits on ordinary updates; no demand to publish after every workout |
| Public launch presentation | Premium onboarding, original identity, cinematic captioned trailer, polished README, creator attribution and contribution entry points | No animation requirement overrides accessibility, honesty or performance |
| Privacy | All personal fields private until selected; field-level public projection; public preview | Hiding a widget is not deletion from Git history |
| Quality | Mobile layout, keyboard access, reduced motion, semantic HTML, tested SVGs in GitHub | Trailer polish does not block core correctness |

All six requested widgets remain launch requirements. Implement the heatmap and statistics first to prove the end-to-end loop; that milestone is not a redefinition of the final MVP.

**Launch publishing priority:** early template/workflow proof and delivery of the pilot-selected recurring update path; automation is opt-in for each user. The shared core and its small Node workflow adapter are mandatory. A standalone CLI and installable Marketplace Action are not. Users who decline Actions can still generate and upload SVGs directly.

**Optional after the core MVP:** standalone CLI, public-source recalculation mode, scheduled refresh, paired light/dark Markdown, ZIP download if testing shows need, encrypted backup format and a dedicated Marketplace Action. Motion is an implementation choice only when it improves required polish within budgets; the cinematic launch trailer itself is mandatory.

**Future only:** authenticated GitHub publishing via a separately approved architecture, additional import formats, account-independent sync, and other exercise domains. All originally excluded features remain excluded: running/cycling/general cardio, nutrition, AI coaching, programs, wearables, fitness-service integrations, native apps, feeds, leaderboards, subscriptions/payments, central databases, microservices, Kubernetes, complex infrastructure, and advanced themes.

### Product success criteria

Start initial testing during the proof of concept with three to five developers, including mobile users and an existing profile README. Each installs a real generated widget and performs at least three updates across two sessions. Proposed gates, not measured outcomes: at least 80% complete updates without assistance; median active update effort ≤60 seconds and each supported desktop/mobile flow ≤120 seconds for at least 80% of attempts; no repeated README edits, workflow edits or token setup. Time starts at public review and includes copying, navigation and committing; measure Action waiting/cache delay separately. If the gate fails, simplify and retest before building the full application. Record first-install effort separately, targeting ≤10 minutes once signed into GitHub.

Users may log several workouts locally and publish one batch at their chosen cadence. Returning workout entry target stays under 30 seconds. Public state remains visibly dated until updated. Before launch repeat the pilot with at least five developers using the polished experience, aiming for four of five to generate a widget within five minutes and install it within ten. Every participant must understand the public/private boundary; confusion is a design defect even when timing passes.

For DevByMidnight, measure attribution recognition in these consented sessions and review aggregate stars, forks, issues, first contributions and referral/search data where available after launch. These are learning signals, not promised growth or feature gates. No centralized fitness/event tracking, automatic starring or unsolicited outreach is introduced.

## 4. Feasibility and architecture alternatives

| Alternative | Strengths | Costs/limitations | Decision |
|---|---|---|---|
| Next.js static export + local data + manual assets | Static SEO pages and React application in one project; no service credentials | Manual publishing; browser storage lifecycle; strict static feature boundary | Recommended |
| Vite + React | Lean application build, familiar TypeScript | Marketing-page prerendering and route handling need extra decisions | Viable fallback if Next.js adds measurable maintenance overhead |
| Astro + React islands | Strong static content model and limited marketing JavaScript | Additional framework conventions for a mostly interactive dashboard | Viable, no compelling reason to switch from preferred stack |
| Public snapshot + user-owned Action | One approved JSON update can render all selected SVGs; private source history stays local | One-time setup and one user commit per publishing batch; workflow/cache waiting | Leading recurring-update candidate; test before full app |
| Public source configuration + Action | Developer can edit source records and recalculate in their repository | Greater source-data disclosure; not needed to render snapshots | Optional advanced mode after snapshot publishing |
| Static browser + pasted fine-grained PAT | Repository writes possible through REST | User must create a credential; XSS can steal it; poor onboarding | Exclude from MVP, even if kept only in memory |
| OAuth/GitHub App + token broker | Smoother authorized writes and repository selection | Secret handling, service operations, abuse controls, incident response | Future only if usability evidence justifies it |
| Hosted SVG endpoint | Simple image URLs with request-time rendering | Server cost, availability, caching, credentials, central data | Reject for MVP |

Next.js supports build-time static HTML and client components with `output: 'export'`. It does not provide request-time server actions, cookies, dynamic request handlers, redirects/headers, ISR, or the default image optimizer in this mode. Browser storage must be accessed only after browser initialization. Use fixed routes and no per-user server pages. [Next.js static export](https://nextjs.org/docs/app/guides/static-exports)

GitHub's documented OAuth web flow supports PKCE but still requires `client_secret` when exchanging the authorization code. PKCE does not make embedding that secret safe. Device flow avoids that secret but is documented for headless/CLI scenarios; it is not assumed to be a supported browser CORS workaround. Never introduce a public CORS proxy. A future GitHub App would need restricted repository permissions, short-lived tokens, state/PKCE, a protected exchange service and session design. [GitHub OAuth authorization](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps)

### Dependency decisions

| Technology | Decision and responsibility |
|---|---|
| Next.js / React / TypeScript | Keep; static marketing/docs and browser app; strict TypeScript; pin a supported patched release during implementation |
| Tailwind | Keep if contributors know it; use a small token system, not a plugin collection |
| shadcn/ui | Adopt only needed accessible primitives such as dialogs, inputs and selects; inspect copied code and its dependencies |
| Lucide | Keep selected tree-shaken icons; use original achievement artwork |
| Motion | Defer; CSS transform/opacity transitions cover the initial flow |
| Zod | Keep; single runtime source for schemas and inferred types; export JSON Schema where supported and test semantic refinements separately |
| IndexedDB | Keep; one storage adapter; a small `idb` wrapper is justified if it reduces transaction mistakes; no ORM |
| JSON | Keep as sole MVP configuration syntax; no YAML parser |
| SVG | Keep direct, deterministic rendering; no canvas export, screenshot renderer, D3 or charting suite needed for six cards |
| State and forms | React state/reducer and native forms first; no Redux, global state package or generic form framework without need |
| GitHub API | Small `fetch` adapter for public reads; no SDK necessary for three basic read endpoints |
| Testing / tooling | Vitest, Playwright, ESLint, Prettier; npm and one lockfile; no Turborepo/Nx |

## 5. Recommended boundaries and data flow

```mermaid
flowchart LR
  UI[Static website and dashboard] --> DB[(IndexedDB: private local data)]
  DB --> CORE[Shared TypeScript core]
  FILE[Local JSON configuration] --> CORE
  CORE --> REVIEW[Public fields and exact output review]
  REVIEW --> PUBLIC[Approved public projection]
  PUBLIC --> SVG[Deterministic SVG renderer]
  SVG --> FILES[Downloads and Markdown]
  FILES --> MANUAL[User uploads and commits in GitHub]
  MANUAL --> PROFILE[Public profile repository and README]
  API[GitHub public REST API] --> UI
  PUBLIC --> SNAP[One approved public snapshot JSON]
  SNAP --> COMMIT[User commits snapshot in GitHub]
  COMMIT --> ACTION[Opt-in user-owned Action using same core]
  CFG[Optional public source data for recalculation] --> ACTION
  ACTION --> PROFILE
```

The core has no React, DOM, filesystem, network, `process.env`, storage, or implicit wall-clock dependencies. Adapters supply a validated data object, rules version, renderer version and explicit `asOfDate`. Browser and the Node workflow adapter must produce identical bytes for identical inputs and renderer versions; a later CLI uses the same contract.

Keep three different outputs visibly separate:

1. **Private backup:** complete editable history and preferences. Download locally with a prominent private-data label; never include it in a publishing bundle.
2. **Public output:** SVGs, generated Markdown and the existing public render snapshot JSON, containing only approved computed fields. Direct uploads use the SVGs; the proposed Action path uses one snapshot file to render all selected SVGs. An optional verification manifest contains only public artifact hashes, paths and versions. Neither path requires raw fitness history.
3. **Public automation configuration:** a separate optional allowlisted document of records the user explicitly agrees to make public. Required only for repository-based recalculation. It is not a private backup with visibility flags attached.

An aggregate can be public while its input records remain private. For example, “120 workouts” can be exported without dates. Conversely, a heatmap reveals dated activity, and a 100 kg badge reveals at least a strength threshold even if the exact record is hidden. Explain both before approval. [Detailed contract and computation rules](DATA-CONTRACT.md)

### Local persistence

Use versioned IndexedDB stores for the private document and local UI/publication state. Save a mutation and increment its local revision in one transaction. Resolve stale tab edits with revision checks: reload or explicitly overwrite after a conflict prompt, never silently last-write-wins. A small BroadcastChannel notification can refresh another tab; correctness rests on the transaction check.

Show “Saved on this device” only after the transaction succeeds. If storage is unavailable or full, keep an in-memory session, display “Not saved,” and offer a backup download. Ask for persistent storage after meaningful use, tolerate refusal, and keep reminders for private backups. Origin storage can be evicted, and private browsing is temporary; persistence is not a backup. [MDN storage lifecycle](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)

No promised offline reload in MVP: core operations work without network once loaded, but there is no service worker or PWA caching commitment. No cross-device synchronization. Export/import is the transfer mechanism. A change of domain or protocol creates a different storage origin and requires a deliberate backup/import transition.

## 6. User journey and onboarding specification

Use eight logical stages grouped visually into “Set up / Make it yours / Publish.” Show concise progress and one primary action. Optional steps have “Skip for now.” Back navigation preserves entered values, selections and validation. Save the current step only after storage succeeds; resume or restart without deleting history. Identity lookup never blocks trying the product.

| Stage | Screen and defaults | Completion and failure behavior |
|---|---|---|
| 1. Welcome | Value proposition, real sample cards, “Create my widget,” local-data explanation | Sample mode is clearly synthetic and kept separate from user history; no signup |
| 2. GitHub identity | Username field, “Check GitHub,” explanation that this is not authentication | Normalize returned login; report found / not found / unable to check; allow continuing without a lookup |
| 3. Preferences | kg or lb, confirmed browser timezone, categories and exercise suggestions | Units and timezone required with defaults; category/exercise selections optional and editable |
| 4. Initial progress | One quick workout or PR; secondary bodyweight and import actions | All historical entry skippable; no fabricated workout or achievement when skipped |
| 5. Customize | One suggested heatmap or overview; all six available; GitHub Dark/Light/Midnight and border switch | Immediate local preview; missing-data cards explain what to add; no giant settings panel |
| 6. Privacy | All public switches initially off; optional “Select the fields used by these widgets” explicit action | Show exact SVG, Markdown, filenames and disclosure summary; bodyweight requires its own separate opt-in; disabled fields are absent |
| 7. Publish | Pilot-selected default: one-time template/workflow setup and README snippet, then copy approved snapshot and commit one file; direct SVG alternative available | Separate first installation from recurring updates; user can decline Actions; copy/download is not publication |
| 8. Completion | Correct success state, brief optional animation, dashboard, “Star GitGains” link | “Published and checked” only after checks; otherwise “Widget ready” or “Marked installed by you”; no automatic star |

GitHub profile READMEs require a public repository matching the user's login and a nonempty root `README.md`; managed users do not support this feature. Offer ordinary repository README embedding when profile embedding is unavailable. Organization profile behavior is a different feature and is not silently treated as a personal profile README. [Profile README prerequisites](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme)

### Dashboard and visual specification

Mobile navigation: Overview, Progress, Widgets, Settings. Primary action: “Log workout.” Secondary actions: “Add personal record,” “Add bodyweight,” “Record milestone.” On larger screens, use a compact left navigation and two-column cards. Keep data-history editing reachable without turning the homepage into a spreadsheet.

Top status separates local save from publication: “Saved on this device,” “Public changes pending,” “Update copied; commit pending,” “Snapshot found; rendering pending,” “Files found on GitHub,” “README reference verified,” and “Unable to check.” Direct uploads show “Downloaded; upload pending.” A change to an unselected field does not imply public widgets are outdated; a private record that changes an approved aggregate can. Compare public output with the last verified set. Show the previous verified date without pushing users to publish every workout.

Use GitHub-like card outlines, neutral surfaces and readable monospace accents, with an original Midnight palette and original mark. Do not copy GitHub's logo or official badge artwork. Use system fonts initially; one self-hosted display font is optional only if it meets the budget. Establish spacing, typography, focus, contrast and status tokens before detailed screens.

Transitions: approximately 150–250 ms, opacity and small translations; no blocking entrance sequence. Reduced motion removes movement and keeps immediate state feedback. Achievement announcements use a polite live region, with a single dismissible visual moment rather than repeated pop-ups after import. Skeletons are only for real waiting, not artificial latency.

Empty states are actionable: “Log your first workout,” “Add two comparable records to see progress,” “Bodyweight stays on this device unless you choose to share it,” and “No public metrics selected.” Preserve existing data when API calls, imports or exports fail.

## 7. GitHub publishing, updates and verification

### Direct SVG workflow: proof-of-concept baseline and permanent fallback

1. User reviews a public-only preview and downloads one or more files named `gitgains-<kind>.svg`.
2. Website checks the public user, `username/username` repository, default branch, and root `README.md`. Do not assume a `main` branch or infer that any repository README is a valid profile README.
3. If missing, open GitHub's create-repository page and explain the required owner, exact name, Public visibility and README. The user creates it while signed into GitHub. Do not overwrite an existing README.
4. User uploads the SVGs through GitHub's Add file / Upload files interface, preferably to a `gitgains/` folder; a root-upload option is supported if easier on mobile. Show matching paths in the generated snippet.
5. User edits their existing README, inserts the linked image snippet, previews, and commits. A normal example is `[![GitGains gym activity](./gitgains/gitgains-heatmap.svg)](https://gitgains.github.io/)`.
6. User returns to “Check installation.” Website checks file content and generated image references using public REST reads; then offers the profile link for a visual check.
7. Subsequent updates replace the same SVG files and retain the same Markdown paths. New widget selections need a snippet change. The user commits changes once per publishing batch, not once per historical workout.

The website can automate lookup, rendering, downloads, snippets, instructions and public checks. Creating repositories, uploading files, editing README and committing require the user in GitHub. GitHub Actions cannot reach into IndexedDB. A local `blob:` or `data:` image URL cannot serve as a persistent public README image.

### Public API behavior

Use `GET /users/{username}`, `GET /repos/{username}/{username}`, and `GET /repos/{owner}/{repo}/contents/README.md?ref={branch}`; use contents endpoints for the generated assets. GitHub REST permits cross-origin reads. Keep calls on explicit Check actions, cache positive results for the session, cancel superseded requests, set a timeout, and honor retry/reset headers. Public unauthenticated requests are limited to 60 per hour per originating IP, including a shared office NAT. No search endpoint or GraphQL is needed. [User endpoint](https://docs.github.com/en/rest/users/users#get-a-user), [repository contents](https://docs.github.com/en/rest/repos/contents#get-repository-content), [CORS](https://docs.github.com/en/rest/using-the-rest-api/using-cors-and-jsonp-to-make-cross-origin-requests), [rate limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)

Distinguish validation failure from 403/429 limits, network errors, unsupported accounts, and 404 resources. A lookup establishes public identity existence, not control or fitness authenticity. Do not ask for a token to recover from rate limiting.

### Verification contract

The local publishing record stores target owner/repository/branch, expected asset paths and SHA-256 hashes of public bytes, expected snippet markers, check time and result. Fetch exact file contents from a single resolved branch commit where practical, enforce size limits, compare actual bytes, and inspect README source as text for the generated links. Never render remote README HTML or a downloaded SVG as trusted markup.

Only label the matching artifact set “Verified in repository.” A matching README reference gives a second status. This cannot prove profile rendering, account ownership, global cache freshness or independent fitness performance. A visual profile check remains available to the user. Generic edited Markdown that the narrow checker cannot parse is “Not automatically verified,” not “Broken.” Optional manifest upload is a convenience; a manifest hash alone is not proof of actual SVG content.

Camo and image caches can delay visible updates. Show “As of YYYY-MM-DD” inside every time-sensitive widget. Stable URLs are default. If necessary, regenerate the snippet with a public-content hash query parameter or use a content-versioned filename; this requires editing the README and is not a guaranteed purge. Never upload an unchanged file just to produce activity. [GitHub image proxy and cache behavior](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-anonymized-urls)

### Simpler publishing investigation and recommended recurring workflow

| Mechanism | Repeated user work | Security and feasibility | Decision |
|---|---|---|---|
| Direct SVG replacement | Download and upload changed assets, commit once | No workflow permissions or source history disclosure; scales poorly across several widgets | Baseline and fallback; measure on mobile |
| One public snapshot JSON + Actions | Review, copy, open saved GitHub file, replace content, commit | No browser credentials; GitHub authenticates its own editor; Action gets only approved fields | Leading candidate; prioritize prototype and template ahead of CLI |
| One public source JSON + Actions | Edit records in GitHub or commit approved source export | Automatic recalculation possible, but source rows become public | Optional configuration-oriented path; never required for private-history users |
| GitHub Desktop / local repository editing | Replace file and commit/push using an existing local setup | No new GitGains credential; adds installation/context switching for new users | Document as an alternative, not mandatory onboarding |
| Prefilled editor links / issue forms | Appears to reduce entry, but relies on URL payloads or issue parsing | URLs can leak personal data into history/logs; issues add public content and injection/maintenance surface | Reject data-bearing URLs and issue-bot publishing; use clipboard/file transfer |
| Browser PAT, public proxy or unauthenticated dispatch | Potentially fewer user clicks | Introduces credential exposure, backend dependency or unavailable write authority | Exclude; do not smuggle secrets into static hosting |

GitHub officially supports editing files in its signed-in web editor and committing changes, as well as uploading files. That supports the handoff, but does not prove a good mobile experience or guarantee any particular undocumented deep-link/prefill syntax. The POC must test the actual editor journey; fall back to the canonical file page if an edit shortcut fails. [Editing files](https://docs.github.com/en/repositories/working-with-files/managing-files/editing-files), [adding files](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)

Proposed repeat path after one-time setup: log locally → press “Update widgets” → inspect concise public changes and exact preview → “Copy public update” → open saved `gitgains/public.json` in GitHub → replace its content and commit. A path-filtered push workflow regenerates all selected SVGs at stable paths. Normal updates do not need README edits or another setup wizard. Keep download/upload of the same JSON available if clipboard or mobile editing fails. Measure all real GitHub editor/commit actions; one file is not necessarily one click.

The website can remember target coordinates and selections, but each publication still requires an explicit user action. No automatic clipboard writes on logging. Preview added/changed/removed disclosures; new metrics/bodyweight permissions default off. A snapshot already contains computed values and keeps its original `asOfDate`: an Action must not re-date it or award fresh achievements. Snapshot rendering does not need public raw records. Source-mode recalculation remains separate. [Action push triggers](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#push)

### Repository template and opt-in automation: prioritized launch path

Use a separate small template, not the application source repository. It contains an empty public JSON example, generated samples clearly marked as samples, setup instructions and a pinned optional workflow. “Use this template” creates a new repository; it cannot merge into an existing profile repository. Existing-profile users copy the documented files instead. [Repository templates](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template)

Recommended layout in the user's profile repository: `gitgains/public.json` (a public render snapshot), `gitgains/*.svg`, `.github/workflows/gitgains.yml`. A minimal internal Node adapter in the pinned generator source renders the snapshot. It is not a general-purpose CLI or a Marketplace product. The template is a launch deliverable for the validated automation lane; use stays optional. Existing profiles receive a minimal install bundle without replacing their README or unrelated workflows. Test both installations during the POC. All committed JSON is public, even when a widget is later disabled.

Trigger on changes to that configuration and generator version, plus manual dispatch. No cron by default. Generate to a temporary directory, validate all output, then commit only changed owned assets with a bot identity and normal current commit timestamps. Fixed output paths, bounded retries for a branch race, and per-branch concurrency prevent conflicting writes. No force pushes, backdated commits or synthetic activity. Branch protections remain effective; if bot writes are prohibited, produce a downloadable artifact and explain the manual commit path instead of requesting broader access.

A weekly scheduled refresh may later be offered only for explicitly public source-mode data. Scheduling snapshot rendering cannot refresh its statistics and must not change its as-of label. GitHub documents delayed/dropped scheduled runs and automatic disablement after 60 days without activity in public repositories. Snapshots remain honest without a schedule. [Workflow schedule limitations](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)

The first POC is complete only after a real GitGains SVG is visible on a consenting maintainer/tester's profile, a later change is visible, and the repeat-update pilot compares the two paths. Use synthetic gym data; do not publish another person's data or edit their profile without their participation. The exact-host ownership gate can proceed separately: a local static POC can generate the files, but links to an unlaunched website must not be presented as working. If neither path meets the repeat-effort gate, return to publishing design before building the full app. Do not waive privacy requirements or assume a backend is the answer.

## 8. Widget generation architecture

Pipeline: validate input → normalize units/dates → compute domain facts → project approved public fields → validate public view model → render SVG and accessible text → verify safe output → download. The renderer accepts only the public view model. Preview and download use exactly the same renderer, not a visually similar React reimplementation.

| Widget | Required public fields | Layout / missing-data behavior |
|---|---|---|
| Activity heatmap | Date-to-active-day series for an approved interval | Calendar-year grid, default current year; binary active/inactive coloring avoids volume incentives; future days neutral; year and legend visible |
| Statistics overview | Individually selected total, current week/month, active weeks, consistency; optional bodyweight/milestone summaries | Render only selected metrics; category breakdown only with separate consent |
| Personal records | Selected series, best value, unit, exercise/context label; date only if selected | Bounded visible rows; clear rep/load context; user chooses which rows appear |
| Strength progression | One selected comparable record series and approved dated progression points | Minimal line chart; absolute and percent delta if approved; one point shows “Add another comparable record” |
| Training streak | Current/longest active-week count and as-of date | Explicitly label weeks, never imply daily training is required |
| Achievement collection | Explicit badge IDs; optional unlock dates | Original icons and names; self-reported label; no source evidence embedded |

Use a shared card shell, theme tokens, geometry helpers, text formatter, safe SVG primitives and accessible labels. Export fixed intrinsic dimensions with `viewBox` for scaling. Set practical card widths around 400–720 px, and use readable stacked rows for narrower widgets. In the website, an annual heatmap may scroll in its own labeled region; a README image scales as one image, so test small-screen legibility and offer a fixed compact time-window option if needed. No promise of interactive tooltips on GitHub.

The mandatory Node adapter has one responsibility: validate and render a public snapshot for the workflow. It rejects private backups, unsupported versions, output traversal and symlinks. Do not build a command framework or package-distribution workflow around it. A later standalone CLI may add private validation/projection and exports if users need it; it must apply the same consent boundary and never copy private input into a public output directory.

No scripts, event handlers, `foreignObject`, embedded HTML, external fonts/images, CSS imports, user-provided paths or arbitrary CSS. Permit only known SVG elements and attributes with finite bounded numbers. XML-escape all text and attribute strings including titles, descriptions and custom exercise names. Use fixed theme names and fixed templates instead of accepting custom markup. Render the preview via an image Blob URL, revoke it on replacement, and retain an accessible HTML summary outside it.

SVGs include a subtle GitGains text mark. The Markdown wraps the image with a link to `https://gitgains.github.io/`; links inside an SVG embedded as an image are not the attribution mechanism. Metadata, alt text and filenames contain only approved public information. Assets are static and animation-free for reliability; the website can animate the surrounding preview.

## 9. Existing open-source patterns worth reusing

| Project inspected | Useful pattern | GitGains decision |
|---|---|---|
| [GitHub Readme Stats](https://github.com/anuraghazra/github-readme-stats) and its [Card implementation](https://github.com/anuraghazra/github-readme-stats/blob/master/src/common/Card.js) | Shared SVG shell, theme tokens, border controls and accessible text; its README now marks the original unmaintained and points to successors | Learn the composition pattern; do not make a maintained product depend on the old hosted endpoint or copy permissive arbitrary-body rendering |
| [GitHub Readme Stats Action](https://github.com/stats-organization/github-readme-stats-action) | Generate SVGs inside a user's workflow and reference committed files | Relevant publishing pattern for the early POC; keep a shared core, pin dependencies and fail without replacing good assets on errors |
| [Platane/snk](https://github.com/Platane/snk) | GitHub Action plus repository-owned SVG output; light/dark image variants | Reuse the hosting/snippet concept; snake animation and contribution fetching are unrelated and should not become dependencies |
| [lowlighter/metrics](https://github.com/lowlighter/metrics) | Reusable SVG modules, previews and user configuration | Adopt small shared render primitives; avoid its broad plugin/configuration surface for this narrow product |

Inspected material includes READMEs and the shared Card source, not a full security audit or execution of these projects. No source was copied. GitHub Readme Stats metadata reports MIT; Metrics documents MIT. Verify the exact file/revision licenses and notices before any future code reuse; do not assume all assets have the same license. A small original renderer is likely less work than adapting a general GitHub statistics engine. GitGains does not need to fetch native contribution data at all.

## 10. Security and privacy threat model

Assets: private workout/bodyweight history, backups, user intent about disclosure, generated public files, maintainers' release credentials, and repository write authority in optional workflows. Actors: ordinary users, malicious import authors, compromised dependencies/contributors, hostile same-origin code, malicious extensions/local device users, and public GitHub viewers. Boundaries: import → validation; IndexedDB → public projection; generated text → SVG/XML; repository data → Action; reviewed source → deployed JavaScript.

| Threat / impact | Mandatory mitigation | Residual limitation / evidence to test |
|---|---|---|
| Private data accidentally included in an export | Separate backup/public types; allowlist fields; render only public model; preview bytes and disclosure summary | Sentinel secrets must be absent from SVG, desc/title, alt text, JSON, manifests, logs and filenames |
| Derived information reveals hidden metrics | Separate controls for raw history, totals, deltas and each badge; explain implications | Showing Heavy Build necessarily reveals a threshold; consent cannot make that inference disappear |
| XSS/SVG injection from names/imports | Strict schemas, bounded plain strings, XML escaping, fixed SVG grammar, Blob image preview | Test quotes, `<`, `&`, Unicode controls, URLs and event-handler payloads; inspect final XML |
| Import denial of service / prototype pollution | 5 MiB file limit, bounded arrays/depth, strict unknown-key handling, no recursive object merging, explicit object reconstruction | Reject malicious/broken import before any storage transaction; no YAML aliases or remote includes |
| Compromised application dependency steals local data | Minimal dependency set, lockfile, code review, dependency alerts, no third-party runtime scripts/analytics | Local-first does not protect against a malicious application update |
| Shared-origin project compromises IndexedDB | Keep the `gitgains.github.io` origin dedicated to trusted GitGains content; review any other project Pages under that hostname | Paths/database names are not security isolation; all same-origin scripts can reach browser storage |
| Browser/device loss, eviction, failed migration | Private backups, clear storage status, transactional migration with recovery snapshot, rollback/import path | No centralized recovery; local storage is not encrypted against a device user or extension |
| Misleading publish status | Compare exact public asset bytes and README references; separate downloaded/uploaded/verified states | Cannot prove rendering globally or control of a typed GitHub identity |
| Public Git history and caches preserve deleted data | Explain before publishing; export minimal public assets; give deletion and exposure-response instructions | Local deletion or a new commit cannot retract forks, clones, screenshots or all caches |
| Workflow injection from JSON/text | Treat config as data; no shell interpolation/eval; fixed renderer paths; reject symlinks/traversal | Public configuration can still lie about performance; badges are self-reported |
| Malicious PR runs with write authority | PR checks read-only; never execute untrusted PR code via `pull_request_target` with privileges; isolated build/deploy jobs | Release review remains a human trust boundary |
| Action/dependency supply-chain takeover | Full commit-SHA pinning for actions, reviewed lockfile updates, fixed generator release, provenance where available | Pinning requires ongoing update review; it is not a one-time guarantee |
| Token overreach | No browser tokens; optional Action grants write only to its own repo's publishing job | `contents: write` is repository-wide, not path-scoped; publisher must enforce its own paths |
| Deceptive links/brand impersonation | Fixed GitHub API host; construct URLs from validated pieces; creator links maintained in project configuration; original branding | Do not describe username lookup or achievements as verified identity/fitness |

Set a deployment-tested CSP using a static meta tag where compatible with exported Next.js output; hash required inline scripts during build, keep scripts self-hosted, constrain connections to GitHub API and local app needs, disallow objects and base URL changes. Do not promise server-header CSP or `frame-ancestors` through a meta tag. GitHub Pages does not offer a Next.js request-time header layer. Treat inability to deploy a usable strict CSP as a documented residual risk, not a reason to enable arbitrary HTML rendering.

No centralized fitness collection, telemetry SDK, external font CDN or remote error payloads. State that GitHub, as host/API provider, can receive ordinary request metadata; “no GitGains database” is not “no network data anywhere.” Never transmit fitness values in URL query strings. The public username lookup should be disclosed and user-initiated.

Local deletion: offer private backup first, then confirm and delete the app's IndexedDB database and app-owned preferences, clear in-memory state and notify other open tabs. Do not clear unrelated origin data. Explain that downloaded backups and published Git files require separate deletion. Recovery: import a validated private backup, preview replacement, commit atomically; there is no password reset or server restore.

Before launch, provide `SECURITY.md` with a tested private reporting channel, supported versions and response expectations. Security fixes use reviewed releases and clear exposure instructions. [GitHub secure workflow guidance](https://docs.github.com/en/actions/reference/security/secure-use)

## 11. Proposed repository structure and engineering standards

One source repository with one package/lockfile. All paths below are proposed:

```text
gitgains/
  src/
    app/                    # static routes and layouts
    components/ui/          # only adopted primitives
    features/               # onboarding, dashboard, publishing
    core/
      schema/               # document types and semantic validation
      dates/                # calendar-only operations
      statistics/
      achievements/
      privacy/
      widgets/              # SVG renderer and theme tokens
      migrations/           # only when actual persisted versions change
    adapters/               # IndexedDB and public GitHub reads
  scripts/render-public/    # minimal Node workflow adapter; CLI deferred
  public/                   # original brand assets and static examples
  schemas/                  # generated, versioned JSON Schema
  examples/                 # synthetic private/public examples
  tests/{unit,integration,e2e,fixtures}/
  docs/{architecture,configuration,security,planning}/
  templates/profile/        # prioritized opt-in user workflow, no personal data
  .github/
    ISSUE_TEMPLATE/
    PULL_REQUEST_TEMPLATE.md
    workflows/{ci,security,release}.yml
    dependabot.yml
    CODEOWNERS
  README.md
  LICENSE
  CONTRIBUTING.md
  SECURITY.md
  CODE_OF_CONDUCT.md
  CHANGELOG.md
  package.json
  package-lock.json
```

The website repository `gitgains/gitgains.github.io` contains deployment instructions, a reviewed source revision file and its Pages workflow. Do not duplicate application source across both repositories.

README is a public launch asset: original hero/wordmark, slogan, attractive real-rendered synthetic widgets, captioned trailer/poster link, live-site link, first-install and repeat-update guide, privacy/publishing limitations, local development commands, contribution routes and “Built by DevByMidnight” with confirmed official links. CONTRIBUTING provides setup, core boundaries and a small first-contribution path; seed a few genuine scoped issues after launch authorization. Issue templates request redacted examples, never private backups. PR guidance covers behavior, tests, privacy and screenshots where relevant. Keep these documents concise and useful rather than building governance for its own sake.

MIT is proposed, subject to owner confirmation; no license was created during planning. Use original artwork and keep third-party notices. Adopt a standard code of conduct with a real reporting contact. Document Conventional Commit-style squash titles without requiring contributors to rewrite every personal commit. Use semantic application versions, independent document/rules versions, migration notes and a changelog. Start with reviewed release tags and generated release notes; defer autonomous versioning/publishing bots until release frequency justifies them.

## 12. Testing strategy and release evidence

| Layer | Tests that protect actual requirements |
|---|---|
| Core unit tests | Unit conversion; PR comparability; calendar arithmetic across leap/year boundaries; weekly rules; edits/deletes; deterministic badge results; migration behavior |
| Privacy tests | Every field defaults private; unknown fields fail closed; positive allowlist cases; private sentinel absent from every public artifact and log; inferential disclosures shown |
| Renderer tests | XML parses; allowlisted tags/attributes only; fixed inputs produce identical browser/Node SVG; long labels, special characters, empty/single-point data, every theme/border |
| Storage/import integration | Transaction failure, quota/storage denial, restart/resume, concurrent tabs, malformed/oversize import, old/new schema, replacement cancel, recovery snapshot |
| Playwright | Onboard → log → customize → approve → download → reopen; edit/delete → recalculate → export; backup roundtrip; public-only import warnings; mobile and keyboard routes |
| GitHub adapter | Mock 200/404/403/429/timeout, renamed user, non-main branch, missing/root README, mismatched assets and readme references; no API dependence in regular tests |
| Static build | Export at root and representative `/gitgains` base path; serve actual output; direct-load/refresh nested routes; fonts/icons/images/404/canonical/sitemap checks |
| Accessibility | Automated axe checks plus manual keyboard, screen reader, 200–400% zoom, reduced motion and focus-order review |
| Visual | Deterministic fixtures and screenshot review for six widgets × three themes, narrow/wide layouts, empty and extreme values; no snapshot approval without looking |
| Real GitHub smoke test | After implementation approval, publish synthetic data to a maintainer-owned test profile; check signed-out desktop/mobile rendering, update cache behavior and attribution |

Regular CI must not write to arbitrary user repositories. Real publication and initial user tests happen first in the POC, then repeat against all widgets before launch. Browser public checks do not replace actual GitHub rendering. Include three updates across two sessions, clipboard failure, missing/disabled Actions, incompatible generator version, branch protection, stale assets and cache delay. Snapshot-found, workflow-complete and matching-SVG-verified are separate observations. There are no current application test results because implementation has not begun.

## 13. CI/CD and deployment to gitgains.github.io

Production build settings: `output: 'export'`, `basePath: ''`, `trailingSlash: true`, self-hosted/preoptimized assets, and `images.unoptimized: true` if `next/image` is used. Site URL is exactly `https://gitgains.github.io`. Use `next build` and deploy `out/`; do not use the removed `next export` command. No catch-all server route, runtime API endpoint or server redirect is part of production.

Keep a build-time base-path option for forks and the requested portability test. Next links apply `basePath`, while raw asset references require a common path helper; do not double-prefix links. `assetPrefix` is not a substitute for application base-path handling. Absolute canonical/OG/sitemap URLs come from one validated site configuration. [Next.js basePath behavior](https://nextjs.org/docs/app/api-reference/config/next-config-js/basePath)

**Source CI:** pull requests run clean locked installation, format/lint/type checks, unit/integration tests, static build and focused Playwright tests. Main runs the same required checks. Security workflow runs CodeQL for JavaScript/TypeScript and dependency review where available for the public repository; Dependabot proposes npm and Actions updates. Review high-impact findings, use documented time-bounded exceptions, and do not claim a scanner proves security.

**Website deployment:** after a reviewed source release, a maintainer updates the full source commit SHA in `gitgains/gitgains.github.io`. Its workflow checks out the public source at that exact SHA with credentials disabled, builds and validates the export in a read-only build job, uploads the Pages artifact, then deploys in a separate protected `github-pages` environment job. Only the deployment job gets `pages: write` and `id-token: write`; source checkout needs at most read access. Deploy only the trusted default branch. Full SHA-pin all referenced actions, including GitHub-maintained ones. [Official Pages workflow requirements](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

This deliberate release-promotion step avoids a long-lived cross-repository token. The source repository's `GITHUB_TOKEN` is scoped to the source repository and cannot simply deploy the other repository's Pages site. Automatic cross-repository dispatch would require a separately scoped credential and is not necessary for MVP. Alternatively, the user could choose a single canonical source/site repository under `gitgains`, but that changes the originally proposed source location. [GITHUB_TOKEN repository scope](https://docs.github.com/en/actions/concepts/security/github_token)

Owner setup: establish the GitGains organization/account, create the public website repository, select GitHub Actions as Pages source, enable HTTPS, configure branch/environment protection and verify the first deployment URL. No custom domain or `CNAME` is needed for this target. Roll back by restoring a previously reviewed source SHA and redeploying; schema compatibility must be considered before rolling the application back.

The user widget workflow, prioritized for launch but opt-in to use, has separate repository-scoped authority. It does not need `pages: write`, OIDC, a GitHub App or a PAT. Render in a read-only job; publish validated artifacts in a guarded `contents: write` job. Do not run package install/build hooks in the write job. Pin generator code and dependencies; configuration may not select arbitrary executable URLs or revisions. On incompatible schema/renderer versions, preserve existing assets and show a one-time upgrade instruction, not a false publish success. Test upgrade friction in the early pilot. [Repository-scoped GitHub token](https://docs.github.com/en/actions/concepts/security/github_token)

## 14. SEO, accessibility, branding and launch readiness

Static indexable pages: landing, widget gallery, getting started, configuration reference, privacy, and about/contributing. Include descriptive titles, one clear H1, meaningful internal links, canonical URLs, sitemap at `https://gitgains.github.io/sitemap.xml`, and root `robots.txt`. Dashboard and onboarding shells get `noindex`; no personal content is present in build output. Robots directives do not provide privacy. At this root-domain target, the project controls the correct robots location; a fork hosted under a project subpath must coordinate robots at its origin root. [Google SEO guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [robots limitations](https://developers.google.com/search/docs/crawling-indexing/robots/intro)

Use build-time Open Graph and social-card metadata and an original static 1200×630 preview. Describe GitGains as free/open-source software without fabricated ratings, reviews or user counts. Link “Built by DevByMidnight” to confirmed official profiles maintained in one project configuration. Do not guess creator links. Keep star/contribute calls to action after meaningful value and on the repository; no star-gating.

### Keyword validation result

The review searched the proposed phrases and inspected results. This is qualitative intent research, not a search-volume study. No keyword-volume or conversion dataset was available; none of these phrases is proven to have commercial or substantial search demand.

| Candidate | Observed intent / plan |
|---|---|
| GitHub profile customization | Established broad category with official documentation, README projects and community results; relevant but competitive; use as supporting context |
| GitHub profile badges | Results strongly overlap GitHub-native achievements; clarify “GitGains gym badges” to avoid misleading search intent |
| GitHub gym tracker / gym tracker for developers | Niche positioning; searches also return full workout apps; use only with clear README-widget context |
| GitHub fitness widgets / GitHub README gym stats | No reliable evidence of established demand in this review; descriptive product language, not a forecast |
| Workout contribution graph | Relevant visual metaphor; similar heatmaps exist in broader gym apps; useful feature/help-page language |

Evidence anchors: [GitHub profile documentation](https://docs.github.com/en/account-and-profile/concepts/personal-profile), [profile project topic](https://github.com/topics/github-profile), and an adjacent [workout heatmap implementation description](https://asap-open.github.io/asap-docs/guide/features/progress.html). Do not conclude that sparse results prove an uncontested market. Validate wording with five developer interviews and, after launch, aggregate Search Console query/impression data if the owner chooses to enable it. No user-level tracking is needed.

Target WCAG 2.2 AA: keyboard-accessible controls, visible/unobscured focus, programmatic labels and errors, sufficient contrast, no color-only information, appropriate target sizes, text alternatives and sensible reading order. Prefer 44 px touch controls even where the standard permits smaller. Charts need readable HTML summaries/tables; an SVG's internal description may not be exposed consistently when embedded on GitHub, so generated Markdown needs useful approved alt text. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

Proposed performance budgets: landing route initial compressed JavaScript ≤150 KiB, dashboard/onboarding ≤250 KiB each, typical individual SVG ≤150 KiB; measure production output and adjust design before adding libraries. Aim for LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1 in representative usage; lab scores do not prove field results. No autoplay launch video or animation library on the critical path. Static public preview data must be synthetic and deterministic.

Required public launch assets: original wordmark and visual identity, three-theme widget gallery, polished README hero/presentation, and a cinematic captioned product trailer with a poster/transcript. Storyboard early: terminal introduction, premium onboarding, privacy review, widget generation, a real profile result and a truthful repeat-update sequence. Finish with GitGains, “Built by DevByMidnight,” confirmed creator links and a contribution invitation. Show actual working interactions with synthetic data; edits may compress waits but must not imply unattended publishing. Budget a focused 30–60 second trailer rather than a runtime video engine. Use cleared artwork/music and avoid flashing; publish on-demand video with a static/reduced-motion equivalent, not autoplay in the critical path. Motion as a library remains optional; the visual outcome is required.

Premium onboarding is a launch quality gate: consistent original design, fast live previews, smooth back/resume behavior, refined empty/error/success states, keyboard navigation and reduced-motion parity. Test a visual prototype early, then judge the implemented screens at mobile/desktop sizes. Creator attribution and a clear “Contribute” route must be present in the site, README and trailer; widget Markdown links to the site without exposing private data or adding tracking. Prepare a launch announcement for owner review; sending/posting outreach requires a separate instruction.

## 15. Infrastructure cost and scalability

| Resource | MVP monetary cost assumption | Limit / maintenance implication |
|---|---|---|
| Public GitHub Pages website and HTTPS | $0 under current public-repository offering | 1 GB published site limit and soft 100 GB/month bandwidth; no SLA for the product |
| Standard public-repository Actions | No runner-minute charge under current policy | Quotas, concurrency, storage and fair-use still matter; avoid larger runners and retaining heavy artifacts |
| Browser storage and SVG generation | No central per-user hosting cost | User device limits and backup responsibilities; process bounded imports |
| Public user-owned widget files | No GitGains-operated image service | Git repository history grows; image cache behavior is outside GitGains control |
| GitHub API checks | No purchased API service | Shared-IP rate limits; degrade gracefully |
| Domain, database, auth broker, analytics | None required | Maintainer time, support and security updates remain real costs |

Pages also documents a 10-minute deployment timeout and a soft 10 builds/hour limit that does not apply to custom Actions builds. GitGains should stay a free community project within hosting terms. Current free offerings are not a perpetual guarantee. [Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)

Illustrative capacity calculation, not a forecast: a 1 MiB cold site visit × 50,000 visits is about 49 GiB before cache effects and other assets; 100,000 such visits approaches the published bandwidth envelope. Keep videos outside the critical site payload and monitor owner-level usage. Most widget viewing occurs in user repositories rather than on the GitGains site. If hosting limits become material, reassess with measured traffic instead of building infrastructure early.

## 16. Roadmap, approval gates and definition of done

The [implementation backlog](IMPLEMENTATION-ROADMAP.md) supplies task IDs, dependencies, complexity and acceptance criteria. Revised sequence: thin secure prototype → real profile publication and three repeat updates → early user/publishing decision gate → full gym core and six widgets → premium onboarding/dashboard plus selected template/workflow → security/accessibility and final pilot → complete trailer/README/creator/community presentation → public launch at the target host. Identity work and early visual/storyboard exploration can proceed alongside the prototype. The CLI is outside the critical path.

Launch is done only when the early repeat-update gate and final pilot pass; all gym scope is demonstrated; public-export negative tests, documented calculation rules and backup recovery pass; the premium eight-stage journey resumes correctly; and all six SVGs render on a real profile. The selected template/workflow is delivered with a direct-upload fallback. Original visual identity, finished captioned cinematic trailer, polished README, creator attribution and clear contribution entry points are required. Root/subpath builds, accessibility, security, maintainer deployment/rollback, approved license and accurate docs must be complete. No unresolved high/critical privacy/security defects. Other accepted limitations need an owner and rationale. Versioning/recovery are mandatory; migrations are implemented only when an actual persisted version change exists.

### Risks and decisions requiring review

| ID | Decision / risk | Recommendation / gate |
|---|---|---|
| D1 | Exact `gitgains.github.io` ownership | User-selected target; control and availability unverified; resolve before public launch setup |
| D2 | Source and site repository placement | Keep proposed DevByMidnight source plus minimal GitGains Pages repository; manual reviewed source-SHA promotion |
| D3 | Recurring publishing friction | Test public-snapshot commit + Actions against SVG upload in the early POC; no full-app build until the measured repeat-update gate passes |
| D4 | License and official creator/reporting links | MIT proposed; owner confirms before public release; do not invent URLs/contact details |
| D5 | JSON-only imports | Accept first-party JSON and configuration editing; YAML/CSV/application integrations deferred |
| D6 | Badge and statistic definitions | Preserve rules-v1 proposal under the approved direction; early prototype needs only workout totals; validate full rule fixtures during core implementation |
| D7 | Six widgets and public bodyweight | Six widgets mandatory; bodyweight can be explicitly selected in overview, with private historical dashboard chart; no seventh bodyweight widget required |
| D8 | Automation scope | Template/pinned workflow prioritized for launch, opt-in for users; standalone CLI and Marketplace distribution deferred; source recalculation optional |
| D9 | Snapshot freshness | As-of labels mandatory; no realtime claim; schedule optional and best-effort |
| D10 | Data-loss / public-history limits | Make backups and disclosure education part of the ordinary UX, not buried documentation |
| D11 | Growth and launch readiness | Demand remains unproven; early tests validate the loop, while premium onboarding, trailer, README and creator/community presentation are required for public launch |

The architecture and overall MVP direction are approved. This revision responds to the requested sequencing and launch changes; it is presented before implementation, as requested. Ownership and license remain unresolved, and the publishing recommendation still needs POC evidence. No application work begins during this planning revision.

## 17. Deliverable index

| Requested deliverable | Location |
|---|---|
| 1 Executive summary | §1 |
| 2 Product requirements | §3 |
| 3 Validated MVP scope | §3 and backlog scope tiers |
| 4 Existing project assessment | §2 |
| 5 Technical feasibility | §4, §7, §13 |
| 6 Architecture alternatives | §4 |
| 7 Recommended architecture | §1, §5 |
| 8 User journey/onboarding | §6 |
| 9 Publishing/update workflow | §7 |
| 10 Data/configuration schema | DATA-CONTRACT.md |
| 11 Widget architecture | §8 and public model in DATA-CONTRACT.md |
| 12 Achievement specification | DATA-CONTRACT.md |
| 13 Repository structure | §11 |
| 14 Security/privacy threat model | §10 |
| 15 Testing strategy | §12 |
| 16 CI/CD/deployment | §13 |
| 17 SEO/accessibility | §14 |
| 18 Cost/scalability | §15 |
| 19 Prioritized epics/tasks | IMPLEMENTATION-ROADMAP.md |
| 20 Acceptance/definition of done | §16 and task-level criteria |
| 21 Risks/blockers/decisions | §2, §16 |
