import { useState } from "react";
import { bookmarks, load, records, resolveItems, type RecordData, type SetItems } from "./studyStorage";
import { releaseVersion } from "../data/mockQuestions";
import { duration } from "../lib/analytics";
import { storagePrefix } from "../lib/attempts";
import type { Snapshot } from "../lib/session";

const dateKey = "exam-lab:exam-date";
const action = "rounded-lg border border-teal-700 px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50";
const owns = (key: string) => key.startsWith(storagePrefix() + "attempt:") ||
  key.startsWith("exam-lab:set:") || ["exam-lab:chapter:v1","exam-lab:bookmarks:v1", dateKey].includes(key);

function archive() {
  const rows = [];
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(storagePrefix() + "attempt:")) continue;
      const r = load<Snapshot | null>(key, null);
      if (!r?.attempt?.responses || !r.attempt.state || r.attempt.contentVersion === releaseVersion) continue;
      rows.push({ key, mock: r.attempt.mockId, date: r.attempt.updatedAtMs,
        count: Object.values(r.attempt.responses).filter(a => a?.selectedOption).length });
    }
  } catch { return []; }
  return rows;
}

function backup() {
  const entries = Object.keys(localStorage).filter(owns).map(key => [key, localStorage.getItem(key)]);
  const url = URL.createObjectURL(new Blob([JSON.stringify({format:"exam-lab-1", entries})], {type:"application/json"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "exam-lab-progress.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

async function restoreBackup(file: File) {
  if (file.size > 12000000) throw Error();
  const data = JSON.parse(await file.text());
  if (data.format !== "exam-lab-1" || !Array.isArray(data.entries)) throw Error();
  const additions = new Map<string,string>();
  for (const entry of data.entries) {
    if (!Array.isArray(entry) || entry.length !== 2) throw Error();
    const [key,value] = entry;
    if (typeof key !== "string" || !owns(key) || typeof value !== "string") throw Error();
    const parsed = JSON.parse(value);
    if (!parsed || (key === dateKey ? typeof parsed !== "string" : typeof parsed !== "object")) throw Error();
    if (key.startsWith("exam-lab:set:")) {
      if (!Array.isArray(parsed.ids) || !parsed.responses || !Number.isInteger(parsed.index) ||
          typeof parsed.title !== "string" || typeof parsed.notes !== "string" ||
          !Number.isFinite(parsed.startedAt) || !Number.isFinite(parsed.updatedAt) ||
          (parsed.endedAt != null && !Number.isFinite(parsed.endedAt)) ||
          (parsed.revealed && !Array.isArray(parsed.revealed))) throw Error();
      for (const id of parsed.ids) {
        const response = parsed.responses[id];
        if (!response || !Array.isArray(response.eliminatedOptions) ||
            !Number.isFinite(response.timeSpentMs) || ![null,"A","B","C"].includes(response.selectedOption)) throw Error();
      }
    }
    if (localStorage.getItem(key) === null) additions.set(key,value);
  }
  try { for (const [key,value] of additions) localStorage.setItem(key,value); }
  catch (error) { for (const key of additions.keys()) localStorage.removeItem(key); throw error; }
  return additions.size;
}

export function StudyDashboard({ open }: { open: (items: SetItems, timed: boolean, saved?: RecordData) => void }) {
  const [history] = useState(records);
  const [legacy] = useState(archive);
  const [marks] = useState(bookmarks);
  const [date,setDate] = useState(() => load(dateKey, ""));
  const [message,setMessage] = useState("");
  const completed = history.filter(h => h.endedAt);
  const pending = history.filter(h => !h.endedAt);
  const totals = completed.flatMap(r => Object.values(r.responses)).filter(r => r.selectedOption);
  const minutes = Math.round(totals.reduce((sum,r) => sum + r.timeSpentMs, 0) / 60000);
  function resume(ids: string[], record?: RecordData) {
    try { open(resolveItems(ids), record?.timed ?? false, record); }
    catch { setMessage("Unable to open that record. Export a backup before changing browsers."); }
  }
  function attemptRow(h: RecordData) {
    const answered = Object.values(h.responses).filter(r => r.selectedOption).length;
    return <div key={h.startedAt} className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 py-3">
      <div><strong>{h.title}</strong>
        <p className="text-sm text-slate-600">{new Date(h.startedAt).toLocaleString()} · {answered}/{h.ids.length} answered · {h.timed ? "Timed" : "Untimed"}</p>
        {h.endedAt && <p className="text-sm text-teal-800">{h.correct ?? "–"} correct · {duration((h.endedAt - h.startedAt)/1000)} elapsed</p>}
      </div>
      <button className={action} onClick={() => resume(h.ids,h)}>{h.endedAt ? "View solutions" : "Resume practice"}</button>
    </div>;
  }
  return <section className="my-6 rounded-2xl border border-slate-200 bg-white p-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl font-semibold">Your study record</h2>
      <label className="text-sm">Exam date <input className="rounded-lg border p-2" type="date" value={date}
        onChange={e => {setDate(e.target.value); try {localStorage.setItem(dateKey,JSON.stringify(e.target.value));}
          catch {setMessage("Date could not be saved.");}}}/></label>
    </div>
    <div className="my-4 grid grid-cols-2 gap-3 text-sm text-slate-600 sm:grid-cols-4">
      {[[completed.length,"Sets completed"],[totals.length,"Answers submitted"],[minutes,"Minutes on answers"],
        [date ? Math.max(0, Math.ceil((Date.parse(date + "T00:00:00") - Date.now())/86400000)) : "–","Days to exam"]].map(([value,label]) =>
        <div key={label} className="rounded-xl bg-slate-50 p-3"><strong className="block text-2xl text-slate-900">{value}</strong>{label}</div>)}
    </div>
    {pending.map(attemptRow)}
    {completed.length > 0 && <div className="mb-4">
      <h3 className="font-semibold">Recent practice scores · oldest to newest</h3>
      <div className="my-3 flex items-end gap-1">{completed.slice(0,10).reverse().map(h => {
        const percent = Math.round(100*(h.correct ?? 0)/h.ids.length);
        return <button className="max-w-20 flex-1 text-xs" key={h.startedAt} title={h.title} onClick={() => resume(h.ids,h)}>
          {percent}%<span className="mt-1 block rounded-t bg-teal-600" style={{height:Math.max(3,percent * 0.6)}}/>
        </button>;
      })}</div>
      <details><summary className="cursor-pointer font-semibold">Practice history ({completed.length})</summary>{completed.map(attemptRow)}</details>
    </div>}
    <div className="flex flex-wrap gap-2">
      {!!marks.length && <button className={action} onClick={() => resume(marks)}>Review bookmarks ({marks.length})</button>}
      <button className={action} onClick={() => {try {backup();} catch {setMessage("Backup unavailable.");}}}>Export backup</button>
      <label className={action + " cursor-pointer"}>Import backup<input type="file" accept=".json" className="sr-only" onChange={async e => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          const added = await restoreBackup(file);
          if (added) window.location.reload();
          else setMessage("No new records. Existing data was kept.");
        } catch {setMessage("Could not import this backup. Check its format and available storage.");}
      }}/></label>
    </div>
    <p className="mt-3 text-xs text-slate-500">Local to this browser. Backups include notes and answers. Import adds missing records and keeps existing ones.</p>
    {legacy.length > 0 && <details className="mt-3"><summary>Previous mock versions ({legacy.length})</summary>
      <p>Summaries only. Earlier forms used different answer keys.</p>
      {legacy.map(r => <p key={r.key}>{String(r.mock)} · {r.count} answered · {new Date(r.date).toLocaleDateString()}</p>)}</details>}
    {message && <p role="status">{message}</p>}
  </section>;
}
