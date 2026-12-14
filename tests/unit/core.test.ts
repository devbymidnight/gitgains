import { describe, expect, it } from "vitest";
import { createDocument, isCalendarDate, parseJson, projectPublic, serializeSnapshot, validateDocument, validateSnapshot } from "../../src/core/schema";
import { escapeXml, renderStatistics } from "../../src/core/render";

const today = "2026-12-11";
function shared() {
  const doc = createDocument("Europe/Chisinau", today);
  doc.workouts = [{ id: "one", date: "2026-12-10", categoryIds: ["strength"] }];
  doc.privacy.activity.metrics = ["total-workouts"];
  return doc;
}
describe("public boundary", () => {
  it("starts entirely private", () => {
    expect(projectPublic(createDocument("UTC", today), today)).toBeNull();
  });
  it("exports only the approved total, with no private data in JSON or SVG", () => {
    const doc = shared();
    doc.profile.githubUsername = "private-person";
    doc.categories[0].label = "PRIVATE-CATEGORY-SENTINEL";
    doc.bodyweight = [{ id: "PRIVATE-BODYWEIGHT-ID", date: "2026-12-09", weightGrams: 78913 }];
    const snapshot = projectPublic(doc, today)!;
    const bytes = serializeSnapshot(snapshot) + renderStatistics(snapshot);
    for (const secret of ["private-person", "PRIVATE-", "78913", "2026-12-09", "2026-12-10", "Europe/Chisinau", "categoryIds", "bodyweight"]) expect(bytes).not.toContain(secret);
    expect(snapshot.widgets[0].metrics[0].value).toBe(1);
    expect(projectPublic({ ...doc, bodyweight: [] }, today)).toEqual(snapshot);
  });
  it("does not render a hidden widget", () => {
    const doc = shared(); doc.widgets.enabled = [];
    expect(projectPublic(doc, today)).toBeNull();
  });
  it("recalculates after corrections and preserves historical as-of dates", () => {
    const doc = shared();
    const snapshot = projectPublic(doc, today)!;
    expect(renderStatistics(snapshot)).toContain("AS OF 2026-12-11");
    expect(projectPublic({ ...doc, workouts: [] }, today)!.widgets[0].metrics[0].value).toBe(0);
  });
});
describe("untrusted inputs", () => {
  it("rejects private documents, markup, extra fields and incompatible versions at the renderer", () => {
    const snapshot = projectPublic(shared(), today)!;
    expect(() => validateSnapshot(shared())).toThrow();
    expect(() => renderStatistics({ ...snapshot, rendererVersion: "https://evil.example/code" } as never)).toThrow();
    expect(() => validateSnapshot({ ...snapshot, bodyweight: [78913] })).toThrow();
    const bad = structuredClone(snapshot); bad.widgets[0].metrics[0].label = '<script>alert(1)</script>' as "Workouts";
    expect(() => validateSnapshot(bad)).toThrow();
    expect(() => validateDocument({ ...shared(), schemaVersion: 999 }, today)).toThrow();
  });
  it("rejects invalid calendar dates, future workouts, duplicate IDs and missing references", () => {
    expect(isCalendarDate("2024-02-29")).toBe(true);
    expect(isCalendarDate("2026-02-29")).toBe(false);
    expect(isCalendarDate("2026-13-01")).toBe(false);
    for (const workout of [
      { id: "two", date: "2027-01-01", categoryIds: [] },
      { id: "one", date: today, categoryIds: [] },
      { id: "two", date: today, categoryIds: ["missing"] },
    ]) expect(() => validateDocument({ ...shared(), workouts: [...shared().workouts, workout] }, today)).toThrow();
  });
  it("bounds parsing and rejects pollution keys without merging objects", () => {
    expect(() => parseJson("[".repeat(13))).toThrow("deeply");
    expect(() => parseJson(" ".repeat(5 * 1024 * 1024 + 1))).toThrow("5 MiB");
    expect(() => validateSnapshot(parseJson('{"__proto__":{"polluted":true}}'))).toThrow();
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
  it("escapes every XML special character", () => { expect(escapeXml('<x a="&">\'')).toBe("&lt;x a=&quot;&amp;&quot;&gt;&apos;"); });
  it.each(["midnight", "github-dark", "github-light"] as const)("renders %s deterministically without active content", (theme) => {
    const snapshot = projectPublic(shared(), today)!; snapshot.theme = theme;
    const svg = renderStatistics(snapshot);
    expect(svg).toBe(renderStatistics(validateSnapshot(parseJson(serializeSnapshot(snapshot)))));
    expect(svg).not.toMatch(/<script|foreignObject|\son\w+=|href=|<image|@import/);
  });
});
