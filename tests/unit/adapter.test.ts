import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { createDocument, projectPublic, serializeSnapshot } from "../../src/core/schema";
import { renderStatistics } from "../../src/core/render";
import { renderPublicFile } from "../../scripts/render-public";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

it("Node adapter writes exactly the browser-core SVG and retains old output on rejected input", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "gitgains-render-"));
  const doc = createDocument("UTC", "2026-12-11"); doc.privacy.activity.metrics = ["total-workouts"];
  const snapshot = projectPublic(doc, "2026-12-11")!;
  const input = path.join(directory, "public.json");
  const output = path.join(directory, "rendered");
  await writeFile(input, serializeSnapshot(snapshot));
  await renderPublicFile(input, output);
  const svg = await readFile(path.join(output, "gitgains-statistics.svg"), "utf8");
  expect(svg).toBe(renderStatistics(snapshot));
  const bundledOutput = path.join(directory, "bundled");
  await promisify(execFile)(process.execPath, ["templates/profile/gitgains/render-public.mjs", input, bundledOutput]);
  expect(await readFile(path.join(bundledOutput, "gitgains-statistics.svg"), "utf8")).toBe(svg);
  await writeFile(input, JSON.stringify(doc));
  await expect(renderPublicFile(input, output)).rejects.toThrow();
  await expect(promisify(execFile)(process.execPath, ["templates/profile/gitgains/render-public.mjs", input, bundledOutput])).rejects.toThrow();
  expect(await readFile(path.join(output, "gitgains-statistics.svg"), "utf8")).toBe(svg);
});
