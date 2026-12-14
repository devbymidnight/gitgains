# GitGains profile proof of concept

This package renders one gym workout-count SVG from an explicitly public snapshot.
The included count of **12 workouts is synthetic demo data**, not DevByMidnight's fitness history.
The target website is `https://gitgains.github.io/`; deployment there is not yet verified.

## First installation

1. Use a public repository named exactly like your GitHub username. Keep your existing root `README.md`.
2. Copy the `gitgains` folder and `.github/workflows/gitgains.yml` from this package into that repository. Include `THIRD-PARTY-NOTICES.txt` with the renderer. Replace the sample `public.json` with an approved snapshot from the prototype before publishing personal data.
3. Append the following Markdown to your existing README once:

   ```md
   [![GitGains completed gym workouts](./gitgains/gitgains-statistics.svg)](https://gitgains.github.io/)
   ```

4. Commit on the default branch. In the Actions tab, wait for **Update GitGains widget** to finish. If Actions are disabled, enable this workflow if your repository policy permits, or use direct SVG upload. Do not weaken branch protections.
5. View your profile while signed out. The widget should match the reviewed preview. GitHub image caches can delay the visible result.

For the synthetic test, add “GitGains prototype — synthetic demonstration data” immediately above the image. No personal workout history is needed.

## Each update

Log workouts locally, select what is public, review the exact output, then copy the public JSON. Open `gitgains/public.json` on GitHub, edit, replace its contents and commit. The workflow updates the existing SVG; the README stays unchanged. No token, local CLI, repeated workflow setup or repository-wide access is required.

The app's **Check GitHub** reads public files and compares the SVG with the current preview. This verifies file content, not whether GitHub's image cache has refreshed. Downloaded/copied data is not published until a commit succeeds.

## Direct upload fallback

Upload the reviewed SVG as `gitgains/gitgains-statistics.svg` and commit. Use the same README snippet. If you switch from automation to direct uploads, disable this specific workflow so a pending run cannot overwrite the manual SVG. Updates require replacing this single file.

## Security and failure behavior

- Only a strict `gitgains-public-snapshot` with renderer version `0.1.0` is accepted. Private backups, unknown keys and unsupported versions fail before output changes.
- The bundled renderer is generated from the same TypeScript core as the browser. Users do not install dependencies during Actions runs. Maintainers rebuild with `npm run build:template`; CI checks reproducibility and browser/Node parity.
- Rendering has read-only repository permissions and no stored checkout credential. A separate write job copies only the fixed SVG; it does not execute the renderer or install packages.
- Actions are pinned to full commit SHAs. The write job checks that the snapshot, renderer and workflow still match the versions used for rendering. Changed inputs or a conflicting push fail safely; rerun the latest default-branch workflow.
- The write job uses GitHub's short-lived repository token, normal commits and normal push. Branch restrictions can prevent publishing; use a permitted manual/PR path rather than granting broader access.
- Unchanged output creates no commit. Commits use the Actions bot identity with current timestamps. There is no scheduled job, backdating or synthetic contribution-graph activity.
- Snapshots retain their reviewed as-of date. Automation cannot discover new browser-local workouts or advance private statistics.
- Removing sharing locally does not remove previously published files. Remove the public JSON/SVG and README reference yourself if needed; Git history, caches and copies may remain public.
- Keep private backups outside public repositories. No private backup belongs in this folder.

## Renderer upgrades

Keep the old renderer until you can replace it with a reviewed version matching your new snapshot. Copy the new renderer and notices, inspect the workflow's pinned changes, and commit them with the compatible snapshot. A mismatched version fails and preserves the last good widget. Never replace the renderer with arbitrary code suggested by an imported data file.

This is an early prototype package, not the finished public repository template. Its GitGains license still needs owner confirmation before public distribution; bundled dependency notices are included separately.
