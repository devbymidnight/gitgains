"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowDownToLine, ArrowRight, ArrowUpRight, Check, CheckCheck, ChevronDown, Code2, Copy, Dumbbell, GitFork as Github, Layers, LockKeyhole, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { createDocument, documentSchema, MAX_FILE_BYTES, parseJson, projectPublic, serializeSnapshot, themes, validateDocument, type PrivateDocument } from "../core/schema";
import { MARKDOWN, renderStatistics } from "../core/render";
import { loadDocument, saveDocument, todayInZone } from "../adapters/storage";
import { safeUsername, verifyProfile } from "../adapters/github";

function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a"); link.href = url; link.download = name; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function message(error: unknown) { return error instanceof Error ? error.message : "Something went wrong. Your saved data has not been replaced."; }

export default function Studio() {
  const [doc, setDoc] = useState<PrivateDocument | null>(null);
  const [revision, setRevision] = useState(0);
  const [today, setToday] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState("strength");
  const [editId, setEditId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [storageReady, setStorageReady] = useState(false);
  const [status, setStatus] = useState("Opening your local workspace…");
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [view, setView] = useState<"preview" | "json">("preview");
  const [username, setUsername] = useState("devbymidnight");
  const [publishStatus, setPublishStatus] = useState("");
  const [checking, setChecking] = useState(false);
  const [checkedSVG, setCheckedSVG] = useState("");
  const [approved, setApproved] = useState("");
  const [svgURL, setSvgURL] = useState("");
  const [imported, setImported] = useState<PrivateDocument | null>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const day = todayInZone(zone);
    setToday(day); setDate(day);
    loadDocument().then((saved) => {
      const document = saved?.document ?? createDocument(zone, day);
      setDoc(document); setRevision(saved?.revision ?? 0); setStorageReady(true);
      setToday(todayInZone(document.preferences.timeZone)); setDate(todayInZone(document.preferences.timeZone));
      setCategory(document.categories[0]?.id ?? "");
      setStatus(saved ? "Saved on this device" : "Ready on this device");
    }).catch(() => {
      setDoc(createDocument(zone, day)); setStatus("Storage unavailable — session only");
      setError("Could not open saved data. Nothing was overwritten. You can try reloading or use a temporary session and download a backup.");
    });
  }, []);

  const timeZone = doc?.preferences.timeZone;
  useEffect(() => {
    if (!timeZone) return;
    const update = () => setToday(todayInZone(timeZone));
    const timer = setInterval(update, 30000);
    window.addEventListener("focus", update);
    return () => { clearInterval(timer); window.removeEventListener("focus", update); };
  }, [timeZone]);

  const snapshot = doc && today ? projectPublic(doc, today) : null;
  const json = snapshot ? serializeSnapshot(snapshot) : "";
  const svg = snapshot ? renderStatistics(snapshot) : "";
  const canPublish = Boolean(svg && approved === json);
  useEffect(() => {
    if (!svg) { setSvgURL(""); return; }
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    setSvgURL(url);
    return () => URL.revokeObjectURL(url);
  }, [svg]);

  async function persist(next: PrivateDocument) {
    if (lock.current) return false;
    lock.current = true; setBusy(true); setError("");
    try {
      const valid = validateDocument(next, todayInZone(next.preferences.timeZone));
      if (storageReady) {
        const nextRevision = await saveDocument(valid, revision, todayInZone(valid.preferences.timeZone));
        setRevision(nextRevision); setStatus("Saved on this device");
      } else setStatus("Not saved — download a private backup");
      setDoc(valid); setToday(todayInZone(valid.preferences.timeZone));
      if (!valid.categories.some((row) => row.id === category)) setCategory(valid.categories[0]?.id ?? "");
      return true;
    } catch (issue) { setError(message(issue)); return false; }
    finally { lock.current = false; setBusy(false); }
  }

  async function addWorkout(event: FormEvent) {
    event.preventDefault(); if (!doc) return;
    const duplicate = doc.workouts.some((row) => row.id !== editId && row.date === date && row.categoryIds.includes(category));
    if (duplicate && !window.confirm("A similar workout is already logged for this day. Keep another completed session?")) return;
    const workout = { id: editId ?? crypto.randomUUID(), date, categoryIds: category ? [category] : [] };
    const workouts = editId ? doc.workouts.map((row) => row.id === editId ? workout : row) : [...doc.workouts, workout];
    if (await persist({ ...doc, workouts })) { setEditId(null); setToast(editId ? "Workout updated." : "Workout logged. A little stronger, one session at a time."); }
  }

  async function copyUpdate() {
    if (!canPublish) return;
    try { await navigator.clipboard.writeText(json); setPublishStatus("Public update copied — commit pending. Nothing has been sent to GitHub."); }
    catch { setError("Clipboard unavailable. Download public.json instead, then upload it to your profile repository."); }
  }

  async function verify() {
    if (!svg || checking) return;
    const expected = svg;
    setChecking(true); setError("");
    try { const result = await verifyProfile(username, expected); setCheckedSVG(expected); setPublishStatus(result.message); }
    catch (issue) { setPublishStatus(message(issue)); }
    finally { setChecking(false); }
  }

  async function importBackup(file: File | undefined) {
    if (!file) return;
    try {
      if (file.size > MAX_FILE_BYTES) throw new Error("Backup exceeds 5 MiB.");
      const input = parseJson(await file.text());
      const parsed = documentSchema.safeParse(input);
      if (!parsed.success) throw new Error("Unsupported or invalid backup. This prototype supports workouts and private bodyweight only.");
      setImported(validateDocument(parsed.data, todayInZone(parsed.data.preferences.timeZone)));
    } catch (issue) { setError(message(issue)); }
    finally { if (importRef.current) importRef.current.value = ""; }
  }

  function githubFile() {
    try { const login = safeUsername(username); window.open(`https://github.com/${login}/${login}/blob/HEAD/gitgains/public.json`, "_blank", "noopener,noreferrer"); }
    catch (issue) { setError(message(issue)); }
  }

  if (!doc) return <main className="loading"><Dumbbell size={36} /><p role="status">Opening your local workout studio…</p></main>;
  const rows = [...doc.workouts].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const selected = doc.privacy.activity.metrics.includes("total-workouts");

  return <>
    <header className="topbar">
      <a className="wordmark" href="#"><span className="brand-icon"><Dumbbell size={23} strokeWidth={2.2} /></span>git<span>gains</span><span className="version">LAB / 01</span></a>
      <nav aria-label="Main"><a className="active" href="#studio">Workout studio</a><a href="#publish">Publish guide <ArrowUpRight size={13} /></a></nav>
      <a className="creator" href="https://github.com/devbymidnight" target="_blank" rel="noreferrer">Built by <strong>DevByMidnight</strong><ArrowUpRight size={14} /></a>
    </header>

    <main id="studio" className="workspace">
      <section className="intro">
        <div><p className="eyebrow"><span className="live-dot" /> YOUR PROGRESS. YOUR COMMIT.</p><h1>Put in the reps.<br /><span>Show your progress.</span></h1><p className="lede">Your gym progress belongs on your profile.<br className="desktop-break" /> Log it here. Make it yours. Share only what you choose.</p></div>
        <aside className="intro-note"><Code2 size={20} /><span>Track your gym progress<br /><strong>like it’s Git.</strong></span><span className="note-line" /></aside>
      </section>

      <div className="workspace-heading"><div className="section-label"><Layers size={16} /> YOUR WORKSPACE</div><div className={`save-status ${!storageReady ? "warning" : ""}`} role="status"><span className="live-dot" />{busy ? "Saving…" : status}</div></div>
      {error && <div role="alert" className="notice error">{error}<button aria-label="Dismiss error" onClick={() => setError("")}>×</button></div>}
      {toast && <div role="status" className="notice success"><Check size={16} />{toast}<button aria-label="Dismiss notification" onClick={() => setToast("")}>×</button></div>}

      <div className="studio-grid">
        <section className="panel workout-panel" aria-labelledby="activity-heading">
          <div className="panel-header"><div><p className="overline">01 / THE WORK</p><h2 id="activity-heading">Log a workout</h2></div><Dumbbell className="muted-icon" size={23} /></div>
          <p className="panel-copy">No sets. No spreadsheets. Just show up.</p>
          <form onSubmit={addWorkout} className="workout-form">
            <label htmlFor="workout-date">Workout date</label><input id="workout-date" type="date" min="1900-01-01" max={today} value={date} onChange={(e) => setDate(e.target.value)} required disabled={busy} />
            <label htmlFor="workout-category">Training category</label><div className="select-wrap"><select id="workout-category" value={category} onChange={(e) => setCategory(e.target.value)} disabled={busy}><option value="">Gym workout</option>{doc.categories.map((row) => <option key={row.id} value={row.id}>{row.label}</option>)}</select><ChevronDown size={16} /></div>
            <button type="submit" className="button primary" disabled={busy || !date}><Plus size={17} />{editId ? "Save workout" : "Log completed workout"}<span>↵</span></button>
            {editId && <button type="button" className="text-button" onClick={() => { setEditId(null); setDate(today); }}>Cancel edit</button>}
          </form>
          <div className="history-heading"><h3>Recent activity</h3><span>{doc.workouts.length} total</span></div>
          <div className="workout-list">{rows.length === 0 ? <div className="empty-history"><span className="empty-icon"><Dumbbell size={22} /></span><strong>Your first rep starts here.</strong><p>Log a completed workout to start your story.</p></div> : rows.slice(0, 7).map((row) => <div className="workout-row" key={row.id}><span className="workout-icon"><Check size={15} /></span><button className="workout-edit" aria-label={`Edit workout on ${row.date}`} onClick={() => { setEditId(row.id); setDate(row.date); setCategory(row.categoryIds[0] ?? ""); }}><strong>{doc.categories.find((entry) => entry.id === row.categoryIds[0])?.label ?? "Gym workout"}</strong><time>{row.date}</time></button><button className="icon-button" disabled={busy} aria-label={`Delete workout on ${row.date}`} onClick={() => { if (window.confirm("Delete this workout? Your public widget will only change when you publish an update.")) void persist({ ...doc, workouts: doc.workouts.filter((entry) => entry.id !== row.id) }); }}><Trash2 size={14} /></button></div>)}</div>
          {rows.length > 7 && <p className="fine-print">Showing the latest 7 of {rows.length}. All workouts are included in backups and totals.</p>}
          <p className="local-note"><LockKeyhole size={13} /> Stored locally. Never uploaded automatically.</p>
        </section>

        <section className="panel preview-panel" aria-labelledby="preview-heading">
          <div className="panel-header"><div><p className="overline">02 / THE PAYOFF</p><h2 id="preview-heading">Your next profile upgrade</h2></div><span className="pill"><span className="live-dot" /> LIVE PREVIEW</span></div>
          <div className="preview-toolbar"><div className="segmented" aria-label="Preview format"><button aria-pressed={view === "preview"} className={view === "preview" ? "selected" : ""} onClick={() => setView("preview")}>Widget</button><button aria-pressed={view === "json"} className={view === "json" ? "selected" : ""} onClick={() => setView("json")}><Code2 size={13} /> Public JSON</button></div><span className="file-label">gitgains-statistics.svg</span></div>
          <div className="preview-stage">{!snapshot ? <div className="privacy-empty"><div className="privacy-orbit"><ShieldCheck size={28} /></div><h3>Private until you say otherwise.</h3><p>Choose “Share total workouts” below<br />to preview your exact public widget.</p></div> : view === "json" ? <pre className="json-preview" aria-label="Public snapshot JSON">{json}</pre> : <div className="rendered-preview">{svgURL && <img src={svgURL} alt={`GitGains: ${doc.workouts.length} completed workouts, as of ${today}. Self-reported.`} width={620} height={252} />}<p>Ready for your GitHub README. Made for you.</p></div>}</div>
          <div className="customize"><div><span className="control-label">THEME</span><div className="theme-list">{themes.map((theme) => <button key={theme} aria-pressed={doc.widgets.theme === theme} className={`theme-button ${doc.widgets.theme === theme ? "chosen" : ""}`} disabled={busy} onClick={() => void persist({ ...doc, widgets: { ...doc.widgets, theme } })}><span className={`swatch ${theme}`} />{theme === "midnight" ? "Midnight" : theme === "github-dark" ? "GitHub Dark" : "GitHub Light"}{doc.widgets.theme === theme && <Check size={12} />}</button>)}</div></div><label className="border-control"><input type="checkbox" checked={doc.widgets.border} disabled={busy} onChange={(e) => void persist({ ...doc, widgets: { ...doc.widgets, border: e.target.checked } })} />Show border</label></div>
          <div className="privacy-controls"><label className="share-choice"><input type="checkbox" checked={selected} disabled={busy} onChange={(e) => void persist({ ...doc, privacy: { ...doc.privacy, activity: { ...doc.privacy.activity, metrics: e.target.checked ? ["total-workouts"] : [] } } })} /><span><strong>Share total workouts</strong><small>Only your total and the widget’s as-of date become public.</small></span><ShieldCheck size={19} /></label><p><LockKeyhole size={12} /> Workout dates, categories and bodyweight stay private.</p></div>
        </section>
      </div>

      <section className="publish-panel" id="publish" aria-labelledby="publish-heading">
        <div className="publish-intro"><span className="step-number">03</span><div><p className="overline">FROM LOCAL TO YOUR README</p><h2 id="publish-heading">Good work deserves a little visibility.</h2><p>One public file. Your profile. No GitGains login.</p></div><Github size={27} /></div>
        <div className="publish-grid"><div className="review-block"><h3><span>1</span>Review what leaves your device</h3><p>{snapshot ? <><strong>{doc.workouts.length} workouts</strong>, theme, border and as-of date. No raw workout history.</> : "Select a public metric to prepare an update."}</p><label className="approval"><input type="checkbox" disabled={!snapshot} checked={Boolean(json && approved === json)} onChange={(e) => setApproved(e.target.checked ? json : "")} /><span>I reviewed this exact public output. I understand GitHub history and caches can retain it.</span></label><div className="download-buttons"><button className="button primary" onClick={copyUpdate} disabled={!canPublish}><Copy size={15} />Copy public update</button><button className="button secondary" disabled={!canPublish} onClick={() => { download("public.json", json, "application/json"); setPublishStatus("Public JSON downloaded — upload and commit pending."); }}><ArrowDownToLine size={15} />JSON</button><button className="button secondary" disabled={!canPublish} onClick={() => { download("gitgains-statistics.svg", svg, "image/svg+xml"); setPublishStatus("SVG downloaded — upload and commit pending."); }}><ArrowDownToLine size={15} />SVG</button></div></div>
          <div className="github-block"><h3><span>2</span>Commit once. Let the workflow render.</h3><label htmlFor="github-user">Your GitHub username</label><div className="github-target"><Github size={16} /><input id="github-user" value={username} disabled={checking} maxLength={39} onChange={(e) => { setUsername(e.target.value); setCheckedSVG(""); setPublishStatus(""); }} autoComplete="off" placeholder="your-username" /><button className="icon-button" aria-label="Open public update file on GitHub" onClick={githubFile}><ArrowUpRight size={19} /></button></div><p>Replace <code>gitgains/public.json</code> in your profile repository and commit. The installed workflow updates the SVG. No README edit on routine updates.</p><button className="text-button check-link" disabled={!svg || checking} onClick={verify}><CheckCheck size={16} />{checking ? "Checking GitHub…" : "Check published widget"}<ArrowRight size={15} /></button></div></div>
        {publishStatus && <div className="publish-status" role="status"><ShieldCheck size={16} /><span>{publishStatus}{checkedSVG && checkedSVG !== svg ? " Your local preview has changed since that check." : ""}</span></div>}
        <details className="installation"><summary>First-time setup & direct upload instructions <Plus size={15} /></summary><ol><li>Create a public repository named exactly like your GitHub username, with a root <code>README.md</code>.</li><li>Install the pinned workflow from the project’s provided profile setup package (see the project README). Until installed, you can upload the downloaded SVG directly into a <code>gitgains</code> folder.</li><li>Paste this snippet into your README once. Do not replace your existing profile content.</li></ol><pre>{MARKDOWN}</pre><p>Workflow setup is required only once. Copying or downloading does not publish anything. GitHub image caches may delay updates. If you stop sharing a metric, remove its old files from GitHub too; earlier history may remain public.</p></details>
      </section>

      <section className="data-tools" aria-label="Private backup controls"><div><LockKeyhole size={16} /><span>Your data, on your terms.</span><small>Browser storage is not a backup.</small></div><div><button onClick={() => download("gitgains-private-backup.json", JSON.stringify(doc, null, 2) + "\n", "application/json")} className="text-button">Export private backup</button><button onClick={() => importRef.current?.click()} className="text-button">Import backup</button><button className="text-button danger" disabled={busy} onClick={async () => { if (window.confirm("Clear all GitGains data in this workspace? Export a private backup first. This will not remove files already on GitHub.")) { if (await persist(createDocument(doc.preferences.timeZone, today))) { setApproved(""); setPublishStatus(""); setCheckedSVG(""); setToast("Local workspace cleared. Published files and downloaded backups are unchanged."); } } }}>Clear local data</button><input ref={importRef} className="sr-only" type="file" accept="application/json,.json" aria-label="Import private backup" onChange={(e) => void importBackup(e.target.files?.[0])} /></div></section>
      {imported && <section className="notice import-review" aria-label="Review backup import"><div><h3>Replace local data?</h3><p>{imported.workouts.length} workouts and {imported.bodyweight.length} private bodyweight entries. Public sharing will be reset to off. Download your current backup before replacing.</p></div><button className="button secondary" onClick={() => setImported(null)}>Cancel</button><button disabled={busy} className="button primary" onClick={async () => { const replacement = { ...imported, privacy: createDocument(imported.preferences.timeZone, today).privacy }; if (await persist(replacement)) { setImported(null); setApproved(""); setEditId(null); setCategory(replacement.categories[0]?.id ?? ""); } }}>Replace local data</button></section>}
      <footer><span><Dumbbell size={14} /> GitGains <span className="footer-separator">/</span> A small proof of concept. Built with intention.</span><a href="https://github.com/devbymidnight" target="_blank" rel="noreferrer">Build it with us <ArrowUpRight size={14} /></a></footer>
    </main>
  </>;
}
