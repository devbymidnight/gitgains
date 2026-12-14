# GitGains POC status and pilot protocol

Updated 11 December 2026. The owner approved the revised roadmap and authorized using the DevByMidnight profile, creating its public profile repository if needed, for a synthetic-data test. This authorization does not imply the profile has been created or the test completed.

## Implemented locally

- Static Next.js shell with a responsive original visual direction and creator attribution.
- IndexedDB workout add/edit/delete, revision conflicts, honest save failures, backup preview/import/export and local reset.
- A strict shared TypeScript/Zod privacy boundary and one safe total-workouts SVG in three themes.
- Exact public JSON/SVG preview and consent, downloads/copy, guided manual update and public GitHub file verification without authentication.
- A self-contained profile package with synthetic count 12, SVG, reproducibly generated renderer, dependency notices and SHA-pinned workflow. Renderer dependencies are bundled; users need no CLI or registry installation.
- Read-only CI definition and dependency monitoring. CI has not yet run on GitHub.

No complete PR, achievement, bodyweight-dashboard, six-widget or premium onboarding implementation exists yet. The broader data contract remains the full-MVP specification. No backend, account system, token storage, analytics, scheduled publishing or fitness integration was introduced.

## Evidence and outstanding gates

Completed local checks: **15 unit tests**, **4 desktop/mobile Chromium end-to-end tests**, type checking and lint all pass. Both root-path and `/gitgains` static exports built and passed browser smoke checks for hydration, asset loading, IndexedDB persistence and SVG preview. The generated profile bundle matches its source and produces byte-identical SVGs; private-input rejection preserves previous output. Desktop and mobile screenshots were visually inspected. Dependency installation reported zero known audit vulnerabilities at that time. The CI definition reproduces these checks when the source repository is hosted; it has not yet run remotely. Mobile emulation is not a real-device user pilot.

The GitHub connector identifies the authenticated account as `devbymidnight`, but the profile repository was not accessible. Its tools cannot create repositories. Browser control reports its host unavailable; native browser attachment also failed. No remote repository, workflow, README or public widget has been changed. Repository creation is the current external blocker; the owner has been asked to create a public `devbymidnight/devbymidnight` with a README so the authorized file operations can continue through the connector.

Control of the `gitgains` GitHub owner must not be inferred from control of DevByMidnight. The exact site repository needed is **`gitgains/gitgains.github.io`**. Source hosting and target-site deployment remain unverified. Local build success does not prove that `https://gitgains.github.io/` is live.

| Roadmap item | Current status |
|---|---|
| A1 decisions/protocol | Approved direction and protocol recorded |
| A2 hostname/source ownership | Unverified; blocks target-host deployment |
| A3/A4 local shell/privacy/widget | Implemented; focused local validation |
| A5 snapshot template/workflow | Prepared locally; live workflow execution outstanding |
| A6 real profile/install/update | Authorized, blocked on repository creation/access |
| A7 early users | Not started; requires 3–5 consenting developers |
| A8 full-app gate | Open; no passing claim |
| B1 visual direction | Initial studio direction only; no final brand sign-off |
| C–F full MVP/launch | Not started |

## Real profile experiment

1. Read the current profile repository/default branch and README before writing. Preserve all unrelated content.
2. Publish the supplied synthetic SVG with an explicitly labelled demo README section; confirm signed-out rendering.
3. Install the profile workflow/package and commit a reviewed snapshot with count 13. Confirm the workflow succeeds, only its owned SVG changes, and the profile visibly changes. Keep as-of date honest; these counts are synthetic.
4. Repeat with count 14, test a no-change run, then a malformed/version-mismatched snapshot in a suitable isolated test branch/repository without compromising the visible last-good asset. Record commit/run links and visible results.
5. Test existing README and new repository installation, clipboard fallback, Actions unavailable/branch restrictions and one renderer upgrade. Document which failures require user intervention.
6. Record direct-upload and snapshot active steps separately from workflow/cache wait. Do not equate API byte equality with a refreshed profile image.

## Early user protocol

Recruit 3–5 consenting developers. Use synthetic data unless participants voluntarily choose their own reviewed public output. Do not collect bodyweight, private backup files, tokens or unnecessary identifying information. Record anonymous participant IDs and aggregate findings locally; ask separately before recording video/screenshots or retaining identifiable quotes.

Each participant performs installation and at least three updates across two sessions. Cover real mobile and desktop use. Ask them to explain what leaves their device, what remains local, whether clicking Copy publishes, and what happens to past GitHub commits when they unshare a metric.

Measure active effort from review through commit, number of interactions, help required, errors and recovery. Record Actions queue/render time and image-cache delay separately. Test downloaded/copy pending state versus confirmed public file state, failed imports, storage recovery, unavailable clipboard and pending/stale workflow runs.

Gate: at least 80% complete repeat updates without assistance; median active update effort at most 60 seconds; at least 80% of attempts within each supported mobile/desktop flow at most 120 seconds; every participant understands public disclosure. Aim for installation at most 10 minutes after GitHub sign-in. These are acceptance targets, not measured claims. If they fail, simplify and retest before implementing the full app.

## Lean decisions and public launch

Plain CSS is sufficient for the POC; Tailwind, shadcn/ui and Motion can be reconsidered when the full onboarding needs them. A generated Node adapter is part of the template, while a standalone CLI stays deferred. There is no release automation, deployment or finished project template repository until the relevant ownership/license gates are resolved.

Premium onboarding, original identity, all six widgets, accessibility, cinematic trailer, high-quality README visuals, confirmed creator links and community contribution guidance remain mandatory public-launch deliverables. The studio screenshot is development evidence, not a finished trailer or brand approval. MIT remains proposed pending owner confirmation.
