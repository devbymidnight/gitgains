import { openDB, type DBSchema } from "idb";
import { documentSchema, type PrivateDocument, validateDocument } from "../core/schema";

interface SavedDocument { revision: number; document: PrivateDocument }
interface Database extends DBSchema { state: { key: string; value: SavedDocument } }
const database = () => openDB<Database>("gitgains-poc", 1, {
  upgrade(db) { db.createObjectStore("state"); },
  blocking(_current, _blocked, event) { (event.target as IDBDatabase).close(); },
});

export async function loadDocument(today?: string): Promise<SavedDocument | undefined> {
  const db = await database();
  try {
    const saved = await db.get("state", "document");
    if (!saved) return undefined;
    if (!Number.isSafeInteger(saved.revision) || saved.revision < 1) throw new Error("Invalid saved revision.");
    const parsed = documentSchema.parse(saved.document);
    return { revision: saved.revision, document: validateDocument(parsed, today ?? todayInZone(parsed.preferences.timeZone)) };
  } finally { db.close(); }
}

export async function saveDocument(document: PrivateDocument, expectedRevision: number, today: string): Promise<number> {
  const validated = validateDocument(document, today);
  const db = await database();
  try {
    const tx = db.transaction("state", "readwrite");
    const current = await tx.store.get("document");
    if ((current?.revision ?? 0) !== expectedRevision) {
      tx.abort();
      await tx.done.catch(() => undefined);
      throw new Error("Another tab changed your data. Reload before saving; your change has not replaced it.");
    }
    const revision = expectedRevision + 1;
    await tx.store.put({ revision, document: validated }, "document");
    await tx.done;
    return revision;
  } finally { db.close(); }
}

export function todayInZone(timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  return ["year", "month", "day"].map((key) => parts.find((part) => part.type === key)!.value).join("-");
}
