import { z } from "zod";

export const RENDERER_VERSION = "0.1.0" as const;
export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const themes = ["midnight", "github-dark", "github-light"] as const;

export function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < "1900-01-01") return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const date = z.string().refine(isCalendarDate, "Use a valid date (YYYY-MM-DD).");
const id = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);
const label = z.string().trim().min(1).max(80).refine(
  (value) => !/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(value),
  "Unsupported control characters.",
);
const username = z.string().max(39).regex(/^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/);
const empty = () => z.array(z.never()).max(0);
const oneTotal = z.array(z.literal("total-workouts")).max(1);
const timeZone = z.string().max(80).refine((value) => {
  try { new Intl.DateTimeFormat("en", { timeZone: value }); return true; }
  catch { return false; }
}, "Choose a supported timezone.");

export const workoutSchema = z.object({ id, date, categoryIds: z.array(id).max(5) }).strict();
export const documentSchema = z.object({
  kind: z.literal("gitgains-private"),
  schemaVersion: z.literal(1),
  rulesVersion: z.literal(1),
  profile: z.object({ githubUsername: username.nullable() }).strict(),
  preferences: z.object({
    weightUnit: z.enum(["kg", "lb"]), timeZone, weekStartsOn: z.literal("monday"),
    categoryIds: z.array(id).max(50), exerciseIds: empty(),
  }).strict(),
  categories: z.array(z.object({ id, label }).strict()).max(50),
  exercises: empty(), recordSeries: empty(),
  workouts: z.array(workoutSchema).max(20000),
  records: empty(),
  bodyweight: z.array(z.object({ id, date, weightGrams: z.number().int().min(1).max(2000000) }).strict()).max(20000),
  milestones: empty(),
  widgets: z.object({
    theme: z.enum(themes), border: z.boolean(),
    enabled: z.array(z.literal("statistics")).max(1),
    statistics: z.object({ metrics: oneTotal }).strict(),
    personalRecords: z.object({ seriesIds: empty() }).strict(),
    progression: z.object({ seriesId: z.null() }).strict(),
    heatmap: z.object({ year: z.number().int().min(1900).max(9999) }).strict(),
  }).strict(),
  privacy: z.object({
    showUsername: z.literal(false),
    activity: z.object({ metrics: oneTotal, heatmapYears: empty(), categories: z.literal(false) }).strict(),
    records: empty(),
    bodyweight: z.object({ latest: z.literal(false), change: z.literal(false), history: z.literal(false), dates: z.literal(false) }).strict(),
    milestoneIds: empty(), achievementIds: empty(), showAchievementDates: z.literal(false),
  }).strict(),
}).strict();

export type PrivateDocument = z.infer<typeof documentSchema>;
export type Workout = z.infer<typeof workoutSchema>;

export const snapshotSchema = z.object({
  kind: z.literal("gitgains-public-snapshot"), schemaVersion: z.literal(1), rulesVersion: z.literal(1),
  rendererVersion: z.literal(RENDERER_VERSION), asOfDate: date,
  theme: z.enum(themes), border: z.boolean(),
  widgets: z.tuple([z.object({
    kind: z.literal("statistics"),
    metrics: z.tuple([z.object({
      id: z.literal("total-workouts"), value: z.number().int().min(0).max(20000), label: z.literal("Workouts"),
    }).strict()]),
  }).strict()]),
}).strict();
export type PublicSnapshot = z.infer<typeof snapshotSchema>;

export function parseJson(text: string): unknown {
  if (new TextEncoder().encode(text).length > MAX_FILE_BYTES) throw new Error("File exceeds 5 MiB.");
  // Bound depth before JSON.parse, including adversarial unvalidated inputs.
  let depth = 0, quoted = false, escaped = false;
  for (const char of text) {
    if (quoted) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === "{" || char === "[") {
      if (++depth > 12) throw new Error("File is nested too deeply.");
    } else if (char === "}" || char === "]") depth--;
  }
  try { return JSON.parse(text); } catch { throw new Error("This is not a valid JSON file."); }
}

export function validateDocument(input: unknown, asOfDate: string): PrivateDocument {
  if (!isCalendarDate(asOfDate)) throw new Error("Invalid current date.");
  const parsed = documentSchema.safeParse(input);
  if (!parsed.success) throw new Error("Unsupported or invalid backup. This prototype supports workouts and private bodyweight only.");
  const doc = parsed.data;
  if (doc.workouts.length + doc.bodyweight.length > 20000) throw new Error("Too many observations.");
  const categories = new Set(doc.categories.map((row) => row.id));
  if (categories.size !== doc.categories.length) throw new Error("Duplicate category identifiers.");
  if (new Set(doc.preferences.categoryIds).size !== doc.preferences.categoryIds.length ||
      doc.preferences.categoryIds.some((key) => !categories.has(key))) throw new Error("Unknown or duplicate preferred category.");
  for (const rows of [doc.workouts, doc.bodyweight]) {
    if (new Set(rows.map((row) => row.id)).size !== rows.length) throw new Error("Duplicate observation identifiers.");
    if (rows.some((row) => row.date > asOfDate)) throw new Error("Completed observations cannot be in the future.");
  }
  if (new Set(doc.bodyweight.map((row) => row.date)).size !== doc.bodyweight.length) throw new Error("Only one bodyweight entry per day is supported.");
  if (doc.workouts.some((row) => new Set(row.categoryIds).size !== row.categoryIds.length || row.categoryIds.some((key) => !categories.has(key)))) {
    throw new Error("Unknown or duplicate workout category.");
  }
  return doc;
}

export function validateSnapshot(input: unknown): PublicSnapshot {
  const result = snapshotSchema.safeParse(input);
  if (!result.success) throw new Error("Invalid public snapshot or incompatible renderer version. Existing widgets have not been changed.");
  return result.data;
}

export function createDocument(timeZone: string, today: string): PrivateDocument {
  return validateDocument({
    kind: "gitgains-private", schemaVersion: 1, rulesVersion: 1,
    profile: { githubUsername: null },
    preferences: { weightUnit: "kg", timeZone, weekStartsOn: "monday", categoryIds: ["strength"], exerciseIds: [] },
    categories: [
      { id: "strength", label: "Strength" }, { id: "push", label: "Push" },
      { id: "pull", label: "Pull" }, { id: "legs", label: "Legs" }, { id: "calisthenics", label: "Calisthenics" },
    ],
    exercises: [], recordSeries: [], workouts: [], records: [], bodyweight: [], milestones: [],
    widgets: { theme: "midnight", border: true, enabled: ["statistics"], statistics: { metrics: ["total-workouts"] }, personalRecords: { seriesIds: [] }, progression: { seriesId: null }, heatmap: { year: Number(today.slice(0, 4)) } },
    privacy: { showUsername: false, activity: { metrics: [], heatmapYears: [], categories: false }, records: [], bodyweight: { latest: false, change: false, history: false, dates: false }, milestoneIds: [], achievementIds: [], showAchievementDates: false },
  }, today);
}

export function projectPublic(doc: PrivateDocument, asOfDate: string): PublicSnapshot | null {
  const valid = validateDocument(doc, asOfDate);
  if (!valid.privacy.activity.metrics.includes("total-workouts") || !valid.widgets.enabled.includes("statistics") || !valid.widgets.statistics.metrics.includes("total-workouts")) return null;
  return validateSnapshot({
    kind: "gitgains-public-snapshot", schemaVersion: 1, rulesVersion: 1, rendererVersion: RENDERER_VERSION,
    asOfDate, theme: valid.widgets.theme, border: valid.widgets.border,
    widgets: [{ kind: "statistics", metrics: [{ id: "total-workouts", value: valid.workouts.length, label: "Workouts" }] }],
  });
}

export function serializeSnapshot(input: PublicSnapshot): string {
  return JSON.stringify(validateSnapshot(input), null, 2) + "\n";
}
