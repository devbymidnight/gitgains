import { MARKDOWN, WIDGET_PATH } from "../core/render";

export function safeUsername(value: string): string {
  const username = value.trim();
  if (!/^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/.test(username) || username.length > 39) throw new Error("Enter a GitHub username, not a URL.");
  return username;
}

async function get(path: string, raw = false): Promise<string> {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: { Accept: raw ? "application/vnd.github.raw+json" : "application/vnd.github+json" },
    signal: AbortSignal.timeout(12000), credentials: "omit", cache: "no-store",
  });
  if (response.status === 404) throw new Error("Repository or file not found. Upload the widget and check that your profile repository is public.");
  if (response.status === 403 || response.status === 429) throw new Error("GitHub is limiting these public checks. Try later; no token is needed.");
  if (!response.ok) throw new Error("GitHub could not complete this check. Try again later.");
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Empty response from GitHub.");
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.length;
      if (length > 512 * 1024) { await reader.cancel(); throw new Error("GitHub returned a file too large to check safely."); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return new TextDecoder().decode(bytes);
}

export async function verifyProfile(value: string, expectedSVG: string): Promise<{ message: string; commit: string }> {
  const username = safeUsername(value);
  const root = `/repos/${username}/${username}`;
  const repo = JSON.parse(await get(root)) as { default_branch?: unknown; private?: unknown };
  if (typeof repo.default_branch !== "string" || repo.private !== false) throw new Error("A public profile repository is required.");
  const head = JSON.parse(await get(`${root}/commits/${encodeURIComponent(repo.default_branch)}`)) as { sha?: unknown };
  if (typeof head.sha !== "string" || !/^[a-f0-9]{40}$/.test(head.sha)) throw new Error("Could not resolve the repository revision.");
  const [svg, readme] = await Promise.all([
    get(`${root}/contents/${WIDGET_PATH}?ref=${head.sha}`, true),
    get(`${root}/contents/README.md?ref=${head.sha}`, true),
  ]);
  if (svg !== expectedSVG) throw new Error("The published SVG does not match this preview yet. Commit the update, let Actions finish, then check again.");
  const linked = readme.includes(MARKDOWN);
  return {
    commit: head.sha,
    message: linked ? "Matching SVG and generated README snippet found. Open your profile to check the visible result; image caches may take time." : "Matching SVG found. The generated README snippet was not found; check your custom Markdown or paste the supplied snippet.",
  };
}
