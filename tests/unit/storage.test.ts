import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { deleteDB } from "idb";
import { createDocument } from "../../src/core/schema";
import { loadDocument, saveDocument } from "../../src/adapters/storage";
const today = "2026-12-11";
beforeEach(async () => { await deleteDB("gitgains-poc"); });
describe("IndexedDB transactions", () => {
  it("loads using the saved timezone when its calendar day is ahead of UTC", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-10T12:30:00Z"));
    try {
      const doc = createDocument("Pacific/Kiritimati", today);
      doc.workouts = [{ id: "one", date: today, categoryIds: [] }];
      await saveDocument(doc, 0, today);
      expect((await loadDocument())?.document.workouts).toHaveLength(1);
    } finally { vi.useRealTimers(); }
  });
  it("restores the saved revision and rejects a stale tab without losing data", async () => {
    const doc = createDocument("UTC", today);
    expect(await saveDocument(doc, 0, today)).toBe(1);
    const changed = { ...doc, workouts: [{ id: "one", date: today, categoryIds: [] }] };
    expect(await saveDocument(changed, 1, today)).toBe(2);
    await expect(saveDocument(doc, 1, today)).rejects.toThrow("Another tab");
    expect((await loadDocument(today))?.document.workouts).toHaveLength(1);
  });
  it("does not replace existing data on validation failure", async () => {
    await saveDocument(createDocument("UTC", today), 0, today);
    await expect(saveDocument({ kind: "wrong" } as never, 1, today)).rejects.toThrow();
    expect((await loadDocument(today))?.revision).toBe(1);
  });
});
