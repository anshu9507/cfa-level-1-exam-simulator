import { Modal } from "./exam/Modal";
import { CalculatorPanel } from "./exam/CalculatorPanel";
import { bookmarks, bookmarkKey, progressKey, saveSet, type RecordData } from "./studyStorage";
import { TOPIC_NAMES } from "../types/exam";
import { useEffect, useMemo, useRef, useState } from "react";
import { modules, pickSet, practiceBank, releaseVersion, type Progress } from "../data/mockQuestions";
import { EMPTY, updateResponse, type Action } from "../lib/session";
import { clock } from "../lib/time";
import type { PracticeAttempt, QuestionResponse } from "../types/exam";
import { QuestionPanel } from "./exam/QuestionPanel";
import AnalyticsDashboard from "./AnalyticsDashboard";

type SetItems = ReturnType<typeof practiceBank>;
const storageKey = progressKey;
const control = "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";
const primary = "rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white disabled:opacity-40";

function readProgress(): Progress {
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    const valid: Progress = {};
    for (const [id, entry] of Object.entries(raw)) {
      if (!id.startsWith("q:") || !entry || typeof entry !== "object") continue;
      if (!("correct" in entry) || typeof entry.correct !== "boolean") continue;
      if (!("attempts" in entry) || typeof entry.attempts !== "number") continue;
      if (!Number.isSafeInteger(entry.attempts) || entry.attempts < 1) continue;
      valid[id] = { correct: entry.correct, attempts: entry.attempts };
    }
    return valid;
  } catch {
    return {};
  }
}

export function ChapterMenu({ start }: { start: (items: SetItems, timed: boolean, guided?: boolean) => void }) {
  const [level, setLevel] = useState("mixed");
  const [chosen, setChosen] = useState<number[]>([]);
  const [guided, setGuided] = useState(false);
  const [limit, setLimit] = useState(10);
  const [progress] = useState(readProgress);
  const [search, setSearch] = useState(() => new URLSearchParams(window.location.search).get("chapter") ?? "");
  const [mistakes, setMistakes] = useState(false);
  const groups = useMemo(() => modules.map(module => {
    const bank = practiceBank(module);
    const seen = bank.filter(item => progress[item.question.id]);
    const missed = seen.filter(item => !progress[item.question.id].correct);
    return { module, bank, seen, missed };
  }), [progress]);
  const rows = groups.filter(({ module, missed }) =>
    (!mistakes || missed.length > 0) &&
    (module.chapter + " " + TOPIC_NAMES[module.topic]).toLowerCase().includes(search.trim().toLowerCase()));
  const combined = groups.filter(g => chosen.includes(g.module.number)).flatMap(group =>
    (mistakes ? group.missed : group.bank).filter(i => level === "mixed" || i.question.difficulty === level));
  const wrong = groups.reduce((sum, group) => sum + group.missed.length, 0);

  return <section>
    <h2 className="text-xl font-semibold">Chapter practice</h2>
    <p className="my-2 text-slate-600">93 chapters · 3,216 generated questions. Start with new questions first.
      Timed sets allow 90 seconds per question. Your answers and notes save in this browser as you work.</p>
    <div className="my-4 flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <label className="grid flex-1 gap-1 text-sm">Find a chapter
        <input className={control} type="search" placeholder="Search topics or chapters" value={search}
          onChange={e => setSearch(e.target.value)} />
      </label>
      <label className="grid gap-1 text-sm">Difficulty
        <select className={control} value={level} onChange={e => setLevel(e.target.value)}>
          <option value="mixed">Mixed</option><option value="easy">Easy</option>
          <option value="medium">Medium</option><option value="hard">Hard</option>
        </select>
      </label>
      <label className="grid gap-1 text-sm">Questions
        <select className={control} value={limit} onChange={e => setLimit(Number(e.target.value))}>
          {[10, 20, 30, 0].map(n => <option key={n} value={n}>{n || "All"}</option>)}
        </select>
      </label>
      <label className="flex items-center gap-2 py-2 text-sm">
        <input type="checkbox" checked={mistakes} onChange={e => setMistakes(e.target.checked)}/>
        Mistakes only ({wrong})
      </label>
      <label className="flex items-center gap-2 py-2 text-sm">
        <input type="checkbox" checked={guided} onChange={e => setGuided(e.target.checked)}/>
        Instant feedback (untimed)
      </label>
    </div>
    {chosen.length > 0 && <div className="sticky top-0 z-10 flex flex-wrap items-center gap-3 rounded-xl bg-slate-900 p-3 text-white">
      <span>{chosen.length} selected · {combined.length} available</span>
      {[false,true].map(t => <button key={String(t)} disabled={!combined.length} className={primary}
        onClick={() => start(pickSet(combined, progress, limit || combined.length, Date.now()), t, guided && !t)}>
        {t ? "Timed mix" : "Study mix"} · {Math.min(combined.length,limit || combined.length)}
      </button>)}
      <button className="underline" onClick={() => setChosen([])}>Clear selection</button>
    </div>}
    <p className="text-sm text-slate-600">Select chapters to mix them or start any single chapter below. Sets use up to the requested count. Easy drills use clues, medium drills ask for definitions and hard drills pair two cases. Some chapters also include worked scenarios.</p>
    {!rows.length && <p className="py-5">{mistakes && !wrong ? "No mistakes to retry yet." : "No matching chapters. Try clearing the filters."}</p>}
    {Object.entries(TOPIC_NAMES).map(([topic, title]) => {
      const chapters = rows.filter(row => row.module.topic === topic);
      if (!chapters.length) return null;
      return <details key={topic + Boolean(search) + mistakes} open={Boolean(search) || mistakes || undefined}
        className="border-b border-slate-200 py-4">
        <summary className="cursor-pointer font-semibold">{title} · {chapters.length}</summary>
        {chapters.map(({ module, bank, seen, missed }) => {
          const pool = (mistakes ? missed : bank).filter(({ question }) => level === "mixed" || question.difficulty === level);
          const size = Math.min(limit || pool.length, pool.length);
          function launch(timed: boolean) {
            start(pickSet(pool, progress, size, Date.now()), timed, guided && !timed);
          }
          return <div key={module.moduleId} className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div className="mr-auto">
              <label className="flex items-center gap-2 font-semibold">
                <input type="checkbox" checked={chosen.includes(module.number)}
                  onChange={e => setChosen(e.target.checked ? [...chosen,module.number] : chosen.filter(n => n !== module.number))}/>
                {module.chapter}
              </label>
              <p className="text-sm text-slate-600">{seen.length}/{bank.length} attempted · {seen.length - missed.length} correct · {missed.length} to retry</p>
              <progress className="h-2 accent-teal-700" aria-label="Chapter coverage" value={seen.length} max={bank.length}/>
            </div>
            <span className="text-sm">{size ? size + " Q" : "No matches"}</span>
            <button className={primary} disabled={!size} onClick={() => launch(false)}>Untimed</button>
            <button className={control} disabled={!size} onClick={() => launch(true)}>Timed</button>
          </div>;
        })}
      </details>;
    })}
  </section>;
}

export default function ChapterPractice({ items, timed, saved, guided = false }: {
  items: SetItems; timed: boolean; saved?: RecordData; guided?: boolean;
}) {
  const [index, setIndex] = useState(saved?.index ?? 0);
  const [startedAt] = useState(() => saved?.startedAt ?? Date.now());
  const [now, setNow] = useState(() => saved?.endedAt ?? Date.now());
  const [finished, setFinished] = useState(!!saved?.endedAt);
  const [saveFailed, setSaveFailed] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [tool, setTool] = useState("");
  const [notes, setNotes] = useState(saved?.notes ?? "");
  const [marks, setMarks] = useState(bookmarks);
  const [revealed, setRevealed] = useState(saved?.revealed ?? []);
  const [responses, setResponses] = useState<Record<string, QuestionResponse>>(() =>
    saved?.responses ?? Object.fromEntries(items.map(({ question }, i) =>
      [question.id, { ...EMPTY, visitCount: i ? 0 : 1 }])));
  const lastTick = useRef(now);
  const title = useMemo(() => new Set(items.map(i => i.question.moduleId)).size > 1
    ? "Mixed practice" : items[0].question.chapter, [items]);
  const ids = useMemo(() => items.map(i => i.question.id), [items]);
  const deadline = timed ? startedAt + items.length * 90_000 : Infinity;
  const { question } = items[index];
  const current = question.id;
  const answered = Object.values(responses).filter(r => r.selectedOption).length;

  useEffect(() => {
    if (finished) return;
    let focused = document.hasFocus();
    function tick() {
      const end = Math.min(Date.now(), deadline);
      const elapsed = Math.max(0, end - lastTick.current);
      lastTick.current = end;
      if (focused) setResponses(prev => ({
        ...prev, [current]: { ...prev[current], timeSpentMs: prev[current].timeSpentMs + elapsed },
      }));
      focused = document.hasFocus();
      setNow(end);
      if (end >= deadline) setFinished(true);
    }
    const timer = window.setInterval(tick, 250);
    window.addEventListener("blur", tick);
    window.addEventListener("focus", tick);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("blur", tick);
      window.removeEventListener("focus", tick);
    };
  }, [deadline, finished, current]);

  const checkpoint = useRef("");
  useEffect(() => {
    if (saved?.endedAt) return;
    // Save changes immediately. Throttle time-only checkpoints to five seconds.
    const marker = [index, responses[current].lastChangedAtMs, answered, notes, finished,
      responses[current].flagged, responses[current].eliminatedOptions.join(), revealed.length, Math.floor(now / 5000)].join("|");
    if (checkpoint.current === marker) return;
    checkpoint.current = marker;
    try {
      saveSet({ startedAt, title, ids, index, timed, notes, responses, updatedAt: now,
        guided, revealed, endedAt: finished ? now : undefined }, items);
    } catch { setSaveFailed(true); }
    if (finished) window.scrollTo(0,0);
  }, [index, responses, current, answered, notes, finished, now, startedAt, title, ids, timed, items, saved, guided, revealed]);

  function dispatch(action: Action) {
    if (revealed.includes(current) && (action.type === "choose" || action.type === "strike")) return;
    const instant = Math.min(Date.now(), deadline);
    const elapsed = Math.max(0, instant - lastTick.current);
    lastTick.current = instant;
    const done = instant >= deadline || action.type === "submit";
    setResponses(prev => {
      const response = { ...prev[current], timeSpentMs: prev[current].timeSpentMs + elapsed };
      const next = { ...prev, [current]: done ? response : updateResponse(response, action, instant) };
      if (!done && action.type === "visit") {
        const target = next[action.id];
        next[action.id] = { ...target, visitCount: target.visitCount + 1 };
      }
      return next;
    });
    setNow(instant);
    if (done) setFinished(true);
    else if (action.type === "visit") {
      setIndex(items.findIndex(item => item.question.id === action.id));
      setConfirming(false);
      document.getElementById("cb-question-heading")?.focus();
    }
  }

  if (finished) {
    const attempt = {
      id: `attempt:chapter:${startedAt}`, kind: "practice", userId: "user:local",
      contentVersion: releaseVersion, topicId: question.topicId, moduleId: question.moduleId,
      testId: `test:${question.moduleId.slice(3)}:${timed ? "timed" : "practice"}`,
      questionOrder: items.map(item => item.question.id), responses,
      startedAtMs: startedAt, updatedAtMs: now,
      state: timed
        ? { phase: "completed", mode: "timed", endedAtMs: now, deadlineMs: deadline,
            reason: now >= deadline ? "time-expired" : "submitted" }
        : { phase: "completed", mode: "untimed", endedAtMs: now, deadlineMs: null, reason: "submitted" },
    } as unknown as PracticeAttempt;
    return <>
      {saveFailed && <p role="alert">Storage unavailable. This result was not saved.</p>}
      <AnalyticsDashboard title={title} attempt={attempt}
        questions={items.map(item => item.question)} solutions={items.map(item => item.solution)}/>
    </>;
  }

  function visit(i: number) { dispatch({ type: "visit", id: items[i].question.id }); }
  return <main className="cfa-cbt min-h-screen bg-slate-100">
    <header className="sticky top-0 z-20">
      <a className="underline" href="?">Save &amp; exit</a>
      <span>{question.chapter}</span>
      <strong role="timer">{timed ? clock(Math.max(0, Math.ceil((deadline - now) / 1000))) : "Untimed"}</strong>
    </header>
    <div className="mx-auto max-w-4xl p-5">
      <p className="mb-3 capitalize">{question.difficulty} · {answered}/{items.length} answered</p>
      {saveFailed && <p role="alert">Storage unavailable. Keep this page open.</p>}
      <div className="mb-3 flex flex-wrap gap-2">
        <button onClick={() => setTool("calc")}>Calculator</button>
        <button onClick={() => setTool("pad")}>Scratchpad</button>
        <button aria-pressed={marks.includes(current)} onClick={() => {
          const next = marks.includes(current) ? marks.filter(id => id !== current) : [...marks,current];
          try { localStorage.setItem(bookmarkKey, JSON.stringify(next)); setMarks(next); }
          catch { setSaveFailed(true); }
        }}>{marks.includes(current) ? "Bookmarked" : "Bookmark"}</button>
      </div>
      <Modal title="Calculator" open={tool === "calc"} close={() => setTool("")}><CalculatorPanel/></Modal>
      <Modal title="Scratchpad" open={tool === "pad"} close={() => setTool("")}>
        <textarea aria-label="Practice notes" value={notes} onChange={e => setNotes(e.target.value)} rows={9} maxLength={12000}/>
      </Modal>
      <QuestionPanel question={question} response={responses[current]} dispatch={dispatch} number={index + 1} count={items.length}/>
      {guided && !timed && (revealed.includes(current)
        ? <section className="mt-3 rounded-xl bg-white p-4" role="status">
            <strong>{responses[current].selectedOption === items[index].solution.correctOption ? "Correct" : "Correct answer " + items[index].solution.correctOption} · Answer locked</strong>
            <p className="whitespace-pre-line">{items[index].solution.explanation}</p>
          </section>
        : <button disabled={!responses[current].selectedOption} onClick={() => setRevealed([...revealed,current])}>Check answer</button>)}
      <div className="my-4 flex flex-wrap gap-3">
        <button disabled={!index} onClick={() => visit(index - 1)}>Previous</button>
        <button disabled={index === items.length - 1} onClick={() => visit(index + 1)}>Next</button>
        <button className="cb-primary" onClick={() => setConfirming(true)}>Submit set</button>
      </div>
      {confirming && <div role="region" aria-label="Confirm submission" className="my-4 rounded-lg bg-white p-4">
        <p>{items.length - answered} unanswered. Submit and see solutions?</p>
        <button onClick={() => setConfirming(false)}>Keep working</button>
        <button className="cb-primary" onClick={() => dispatch({ type: "submit" })}>Confirm submission</button>
      </div>}
      <nav aria-label="Practice questions" className="flex flex-wrap gap-2">
        {items.map(({ question: q }, i) => {
          const response = responses[q.id];
          return <button key={q.id} aria-current={i === index ? "step" : undefined}
            className={i === index ? "cb-primary" : ""} onClick={() => visit(i)}>
            {i + 1}{response.selectedOption ? " ✓" : ""}{response.flagged ? " ⚑" : ""}
          </button>;
        })}
      </nav>
    </div>
  </main>;
}
