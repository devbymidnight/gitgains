// Smoke-test the static export on an ephemeral localhost port, including asset paths.
import { chromium, expect } from "@playwright/test";
import { once } from "node:events";
const basePath = process.env.GITGAINS_BASE_PATH ?? "";
process.env.GITGAINS_PREVIEW_PORT = "0";
const { server } = await import("./preview.mjs");
if (!server.listening) await once(server, "listening");
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage();
  const failures = [];
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("response", (response) => { if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`); });
  await page.goto(`http://127.0.0.1:${server.address().port}${basePath}/`);
  await page.getByRole("button", { name: "Log completed workout" }).click();
  await expect(page.getByText("1 total", { exact: true })).toBeVisible();
  await page.getByRole("checkbox", { name: "Share total workouts" }).click();
  await expect(page.getByRole("img", { name: /1 completed workouts/ })).toBeVisible();
  await page.reload();
  await expect(page.getByText("1 total", { exact: true })).toBeVisible();
  expect(failures).toEqual([]);
  console.log(`Static export passed at ${basePath || "/"}: hydration, assets, local storage and SVG preview.`);
} finally {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
}
