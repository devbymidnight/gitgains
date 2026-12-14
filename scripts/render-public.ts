import { lstat, mkdir, readFile, realpath, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MAX_FILE_BYTES, parseJson, validateSnapshot } from "../src/core/schema";
import { renderStatistics } from "../src/core/render";

export async function renderPublicFile(input: string, outputDirectory: string): Promise<void> {
  const inputStat = await lstat(input);
  if (!inputStat.isFile() || inputStat.isSymbolicLink() || inputStat.size > MAX_FILE_BYTES) throw new Error("Input must be a regular public JSON file smaller than 5 MiB.");
  const snapshot = validateSnapshot(parseJson(await readFile(input, "utf8")));
  const svg = renderStatistics(snapshot);
  const root = path.resolve(outputDirectory);
  // Reject symlinked ancestors and existing outputs before writing.
  let cursor = root;
  while (true) {
    try { if ((await lstat(cursor)).isSymbolicLink()) throw new Error("Symlink output paths are not allowed."); }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
    const parent = path.dirname(cursor);
    if (parent === cursor) break;
    cursor = parent;
  }
  await mkdir(root, { recursive: true });
  const resolvedRoot = await realpath(root);
  const output = path.join(resolvedRoot, "gitgains-statistics.svg");
  try { if (!(await lstat(output)).isFile() || (await lstat(output)).isSymbolicLink()) throw new Error("Output must be a regular file."); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
  const temporary = path.join(resolvedRoot, `.gitgains-${process.pid}.tmp`);
  await writeFile(temporary, svg, { encoding: "utf8", flag: "wx" });
  await rename(temporary, output);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [input, output, ...extra] = process.argv.slice(2);
  if (!input || !output || extra.length) {
    console.error("Usage: npm run render:public -- public.json output-directory");
    process.exitCode = 1;
  } else {
    renderPublicFile(input, output).then(() => console.log("Public statistics SVG rendered."), () => {
      console.error("Rendering failed. Check the public snapshot, renderer version and output path. Private backups are not accepted.");
      process.exitCode = 1;
    });
  }
}
