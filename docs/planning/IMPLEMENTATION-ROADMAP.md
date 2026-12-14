# GitGains — revised implementation roadmap

Revision 2 approved; milestone A is now in progress. Read with [the technical plan](MVP-PLAN.md), [the data contract](DATA-CONTRACT.md) and [current POC evidence](POC-STATUS.md). Target website: **https://gitgains.github.io/**. Full-app work remains gated on A8.

Current execution order: finish local A3/A4/A5 validation → install and visibly update the synthetic widget on the authorized DevByMidnight profile (A6) → run 3–5 developer repeat-update pilots (A7) → decide the default publishing path (A8) → full gym core, premium onboarding and launch. The profile template now uses a checked-in bundle built from the shared TypeScript core, avoiding a mandatory CLI or per-run dependency installation. A2 ownership verification remains a separate deployment prerequisite.

## What changes

Prove a real widget and repeated updates before building the full application. Move initial user testing into that proof. Prioritize a small public-snapshot template/workflow over a standalone CLI. Keep automation optional for users while delivering the validated path for launch. Make premium onboarding, original identity, a cinematic trailer, polished README and DevByMidnight/community presentation mandatory public-launch outcomes. Preserve the gym-only scope and every essential privacy/security boundary.

Complexity: **S** = focused work; **M** = connected components or significant edge cases; **L** = a cross-cutting feature/trust boundary. Priority: **P0** = early proof and decision gate; **P1** = mandatory public launch; **P2** = optional after launch. These are relative estimates, not calendar promises. Each row has explicit dependencies and acceptance criteria. No full-app work in milestones C–F precedes gate A8; early visual planning in B can run alongside the POC.

## Milestone A — one real profile widget and repeat-update proof

Deliver the smallest secure working loop, not the full domain engine or onboarding application. One statistics SVG showing a real calculated workout count is enough; synthetic workouts are appropriate for the public test. Use the existing document envelopes and empty unused collections. Prototype validators reject unsupported features rather than pretend the entire schema works.

| ID / priority | Task | Dependencies | Size | Acceptance criteria |
|---|---|---|---|---|
| A1 / P0 | Record revised execution decisions and pilot protocol | Owner review of this revised roadmap | S | Approved architecture retained; two publishing candidates, participant consent, measurement boundaries and no-full-app gate recorded; no repeated architecture approval required |
| A2 / P1 | Verify target hostname and source/site ownership | A1; owner GitHub access | S | Control of `gitgains` and `gitgains.github.io` repository rights confirmed before target-host deployment; source location confirmed; no silent hostname substitution |
| A3 / P0 | Build minimal static shell and private workout slice | A1 | M | Next.js export, TypeScript, shared pure core and small IndexedDB adapter; add/edit a dated workout, honest saved/error state; locked dependencies and focused read-only CI |
| A4 / P0 | Generate one safe public widget | A3 | M | Explicit total-workout selection, exact preview, one SVG download and linked Markdown; bounded validation/escaping; synthetic private bodyweight sentinel absent from all public bytes; no tokens |
| A5 / P0 | Prototype single-snapshot workflow and minimal template | A4 | M | One `gitgains/public.json` commit triggers pinned Node renderer; same browser/Node SVG; as-of unchanged; private input rejected; read-only rendering and guarded repository-local write; no arbitrary output paths or empty commits |
| A6 / P0 | Install and update a real GitHub profile widget | A4, A5; participating profile owner | M | Real SVG visible signed out; later changed count visibly confirmed; compare direct upload and snapshot workflow; new-template and existing-README install paths checked; no replacement of unrelated content |
| A7 / P0 | Run initial repeat-update user tests | A6; 3–5 consenting developers | M | Each participant completes installation and ≥3 updates across ≥2 sessions; include actual mobile and desktop use; record assistance, steps, active effort, queue/cache waits, privacy understanding and failure recovery |
| A8 / P0 | Choose recurring publishing path and close POC gate | A7 | S | Evidence supports the selected default, fallback and documented limitations; timing/understanding gate below passes or design is simplified and retested; owner reviews any change removing the proposed template/workflow launch deliverable |

**Gate A — before the full app:** real initial widget and subsequent changes observed on GitHub, not merely downloaded; at least 80% of testers complete repeat updates without assistance; median active update effort ≤60 seconds, and at least 80% of attempts within each supported desktop/mobile flow ≤120 seconds. Count review, copying, navigation and commit actions. Measure asynchronous rendering/cache time separately, including failures; do not hide it in a speed claim. Every tester must understand what becomes public. Aim for installation ≤10 minutes once signed into GitHub, recorded separately from repeat effort.

The leading candidate is review → copy public snapshot → open saved GitHub file → replace/paste → commit; Actions regenerate all selected SVGs. No repeated README edits, workflow edits, local tooling installation or credential setup. Test clipboard failure, branch restrictions, unavailable Actions and one generator-version upgrade. Snapshot mode cannot refresh old values on a schedule. Users can batch local workouts and choose when to publish.

A2 is not a dependency of the first real profile experiment: a local static POC can generate assets. Use synthetic data with a consenting profile owner; do not claim the target website link works before it launches. If no participant/test profile is available, the real-publication gate remains open; a mocked test is not a substitute. If neither candidate meets the gate, revisit publishing UX before the full application. No automatic backend/PAT escalation.

## Milestone B — early brand and premium experience direction

These are lightweight design deliverables alongside the POC, not a second application build. Incorporate findings from A7 before finalizing the publishing screens.

| ID / priority | Task | Dependencies | Size | Acceptance criteria |
|---|---|---|---|---|
| B1 / P1 | Define original GitGains identity and creator attribution | A1 | M | Wordmark, Midnight/light/dark tokens, typography/spacing/focus system; original badge direction; “Built by DevByMidnight” placement and confirmed profile-link inventory; no GitHub affiliation claim |
| B2 / P1 | Test premium onboarding and returning-user screen prototype | B1; A7 findings before sign-off | M | Mobile/desktop prototype covers live preview, privacy, install versus update, back/resume and meaningful errors; participants find publish status understandable; keyboard/reduced-motion design specified |
| B3 / P1 | Plan cinematic trailer and README narrative | B1; A8 before final storyboard | S | Focused 30–60 second shot list showing real setup and repeat publishing, privacy and final profile; creator/contribute ending; caption/poster/transcript plan; no implication of unattended sync |

Gate B: owner-reviewed identity and a usable screen/story direction, with early tester feedback. No finished trailer or comprehensive component library is needed before the product loop is proven.

## Milestone C — full gym core, privacy and all six widgets

Extend the successful POC. Reuse its core, projection and rendering adapter; do not restart with a second implementation. Only concrete scope grows here, after A8.

| ID / priority | Task | Dependencies | Size | Acceptance criteria |
|---|---|---|---|---|
| C1 / P1 | Complete private/public schemas, unit/date semantics and docs | A8, A3 | M | Strict bounded private/snapshot schemas and generated editor schema; integer units, references, date validity and supported-version rejection; no public-source mode or CLI required yet |
| C2 / P1 | Implement gym statistics, PR progression and badge rules | C1 | L | Workouts, active weeks, consistency, comparable PR series and seven gym achievements match DATA-CONTRACT fixtures; edit/delete/backfill/leap-year boundaries pass; bodyweight never a score |
| C3 / P1 | Complete reliable storage, backup, import and deletion | C1, A3 | M | Atomic save, stale-tab protection, storage failure, private roundtrip and preview/cancel replacement pass; local deletion explicit; recovery snapshot before actual version changes; no invented migrations |
| C4 / P1 | Extend public projection and review deltas to all metrics | C1, C2, A4 | L | All personal fields private by default; separate bodyweight/badge controls; aggregate-only consent excludes raw history; added/changed/removed disclosures; sentinel tests cover SVG, JSON, Markdown, logs and filenames |
| C5 / P1 | Complete six SVGs and three themes | C4, B1, A4 | L | Heatmap, overview, PRs, progression, weekly streak and achievements; XML-safe grammar, as-of labels, readable units/context, empty states and long-label behavior; all theme/border combinations visually reviewed |
| C6 / P1 | Verify shared renderer and artifact contracts | C5, A5 | M | Byte parity at matching renderer versions; stable paths; incompatible versions preserve good assets; private docs rejected; removed owned assets handled without touching unrelated files; no fake freshness |

Gate C: all requested gym functions and six widget kinds work through a single core. Private backup restores; unselected data is absent from public bytes. No extra set logging, cardio, coaching, social features or custom-theme engine.

## Milestone D — premium product and validated publishing path

The template/workflow is a product feature, optional for users to enable. Deliver the A8-selected path and a direct-upload fallback. If the pilot supports a simpler alternative instead, record that decision and revise these tasks before implementation rather than building two complex primary journeys.

| ID / priority | Task | Dependencies | Size | Acceptance criteria |
|---|---|---|---|---|
| D1 / P1 | Build premium resumable onboarding | A8, B2, C3, C5 | L | Eight logical stages, skippable history, intelligent defaults, real previews, exact privacy review, back/resume, refined transitions and empty/error/success states; keyboard/reduced-motion parity |
| D2 / P1 | Build lean gym dashboard and settings | C2, C3, C5, B1 | L | Quick workout/PR/bodyweight/milestone entry and history correction; widget selection and JSON import/export; local/public states distinct; no per-workout publish nag or fake saved indicator |
| D3 / P1 | Deliver template/workflow installation and update UI | A8, A5, C6, D1 | M | New-template and existing-profile setup tested; saved target and one reviewed snapshot for all widgets; routine updates preserve README; clipboard/file fallback; disabled Actions/branch policy/version mismatch handled without token requests |
| D4 / P1 | Implement public lookup and honest update verification | D3 | M | Public user/repo/root-README/default-branch checks; rate-limit/network states; verify actual snapshot and SVG bytes at observed revisions; copied/submitted/source-found/render-pending/assets-verified distinguished; old result cannot mark newer data current |
| D5 / P1 | Run formative full-flow test and fix friction | D1, D2, D3, D4 | M | New and returning mobile/desktop users repeat the A7 scenarios; fix confusion before release polish; changes to publishing steps remeasure effort and privacy understanding |

Gate D: premium interface and practical recurring update experience work together. User-owned automation has no access to IndexedDB or private history. GitHub authorization stays in GitHub's interface. A successful Action alone is not evidence that the latest assets are visible on the profile.

## Milestone E — security, accessibility and exact-host release readiness

Grow checks around real features; do not postpone security until this milestone. This is completion and release evidence for controls already introduced in A–D.

| ID / priority | Task | Dependencies | Size | Acceptance criteria |
|---|---|---|---|---|
| E1 / P1 | Complete threat controls, dependency and workflow review | C6, D4 | L | Import/XML injection and private-sentinel tests pass; least privilege and full-SHA action pins; no privileged PR code execution; CSP tested; dependency monitoring and applicable code scanning; private reporting channel verified |
| E2 / P1 | Complete accessibility, visual and performance audit | D5, C5 | L | WCAG 2.2 AA automated/manual checks, real keyboard/screen-reader/zoom and reduced motion; three-theme/mobile screenshots reviewed; stated performance budgets measured with no critical-motion penalty |
| E3 / P1 | Build static website/docs SEO and Pages deployment | A2, A8, B1, D1 | M | Root `gitgains.github.io`, static metadata/OG/sitemap/robots; reviewed source SHA build and protected Pages deploy; HTTPS and rollback verified; representative subpath export/direct-route refresh passes |
| E4 / P1 | Complete end-to-end regression and final five-user pilot | D5, E1, E2, E3 | L | Full backup/save/error journeys and all six widgets verified; real GitHub cache/update checks; ≥4/5 users generate within five minutes and install within ten, repeat-update gate maintained, privacy understood; fix blockers before launch |

Gate E: no unresolved high/critical security/privacy defects, recoverable local data, correct root/subpath behavior and observed real-profile compatibility. Each accepted lesser limitation has a named owner and clear explanation. Public release does not rely on a passing development-server demo alone.

## Milestone F — DevByMidnight presentation and community launch

These are mandatory public-launch deliverables, not optional work after launch. Plan early in B and finish with stable actual product behavior. They need no application backend or extra runtime dependency.

| ID / priority | Task | Dependencies | Size | Acceptance criteria |
|---|---|---|---|---|
| F1 / P1 | Finish polished README and original showcase assets | B3, C5, D5 | M | High-quality hero and three-theme gallery, true first-install/repeat-update guide, privacy limits, live-site link and creator attribution; visuals show synthetic data rendered by the product |
| F2 / P1 | Produce cinematic launch trailer | B3, D5; E2 accessibility review | M | Finished 30–60 second real-product narrative, captions/transcript/poster, cleared media and no flashing; truthful manual commit/async wait portrayal; DevByMidnight and contribution CTA; on-demand embed with static alternative |
| F3 / P1 | Finalize contribution routes, license and concise engineering docs | C1, E1, F1 | M | Confirmed license, creator/reporting links, README/CONTRIBUTING/SECURITY/CoC and useful issue/PR templates; one easy contribution path; architecture/config docs accurate; simple SemVer and reviewed release notes |
| F4 / P1 | Launch review, release and community handoff | E4, F1, F2, F3 | M | Owner reviews complete site/README/trailer/attribution package; reviewed release promoted to target site; signed-out checks pass; prepared announcement and genuine starter-issue drafts ready; posting/outreach only when explicitly instructed |

Gate F: premium onboarding, original identity, cinematic trailer, polished README, creator links and a clear contribution route are complete alongside the functioning product. Review attribution recognition with testers. Track aggregate community outcomes after launch where available, without centralized fitness tracking, auto-starring or invented engagement claims.

## Optional enhancements, ranked after the launch path

| ID / priority | Task | Dependencies | Size | Acceptance criteria |
|---|---|---|---|---|
| O1 / P2 | Add public-source recalculation mode | C1, C4, D3; demonstrated developer demand | M | Explicit row/metadata disclosure review; source subset differences shown; private document rejected; source calculations distinct from rendering snapshot claims |
| O2 / P2 | Add standalone local CLI | C6; demonstrated need beyond browser/template | M | Thin adapter over existing core; safe private projection and public rendering, fixed output containment, useful errors; no duplicate calculation engine |
| O3 / P2 | Add source-only scheduled refresh | O1 | S | Explicit opt-in; delayed/disabled schedule explained; no redating snapshot values, no empty/backdated commits |
| O4 / P2 | Add paired dark/light snippets or ZIP if testing justifies | C5, D5 | S | Measured UX benefit; GitHub/mobile checks pass; public assets only; accessible fallback |
| O5 / P2 | Package a Marketplace Action or release bot if maintenance warrants | D3, F4 | M | Concrete adoption/maintenance case; fixed versions and least privilege; no second renderer or unnecessary credential |
| O6 / P2 | Review aggregate discovery/community outcomes | A2, F4; owner-selected measurement sources | S | Review actual search/referral/community data and qualitative attribution feedback; no user-level analytics or claimed growth without evidence |

Future work requires a separate proposal: authenticated publishing, encrypted backups, additional import syntaxes or synchronization. Broader exercise domains and all original excluded fitness/social/commercial features remain outside this gym-only MVP. No future feature has a mandatory implementation task here.

## Lean implementation decisions

- Mandatory standalone CLI removed; one Node workflow adapter supports the proven publishing path.
- Public snapshot is reused rather than inventing another publish-package schema. Raw-source mode and cron are deferred.
- No migration engine without actual older data, command framework, custom theme system, PWA service worker or multi-package tooling.
- Required polish is judged by the user-visible result; CSS first, Motion only when needed. The trailer is a production artifact, not a new app feature or a mandatory paid tool.
- Automate tests at the boundaries that protect behavior and disclosure. Do not use redundant scaffolding, blanket snapshots or multiple release systems as completion proxies.
- Keep recoverability, strict validation, safe SVGs, accurate publication states, least privilege and dependency review even in the thin prototype.

## Critical path and sequencing

A1 → A3 → A4 → A5/A6 → A7 → **A8 recurring-update gate** → C → D → E/F → public launch. A2 ownership and B identity/story planning proceed alongside the prototype where possible; E3 and F4 still require ownership. F1/F2 can finish during hardening using stable screens, with re-recording if behavior changes. CLI and source-mode cron are not on the critical path.

Re-estimate after A8 using actual installation/update observations. If the first approach is slow or confusing, simplify before investing in the rest of the app. If launch capacity is tight, defer P2 work; do not quietly drop privacy, the six agreed widgets, premium onboarding, trailer, README or creator/community presentation. The approved technical direction is preserved; implementation has not started in this planning turn.
