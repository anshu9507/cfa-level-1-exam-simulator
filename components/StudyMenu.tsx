import { StudyDashboard } from "./StudyDashboard";
import {resolveItems, type RecordData} from "./studyStorage";
import AttemptHistory from "./AttemptHistory";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { type practiceBank } from "../data/mockQuestions";
import { MOCK_IDS, type MockId } from "../types/exam";
import ChapterPractice, { ChapterMenu } from "./ChapterPractice";

export default function StudyMenu() {
  const [mock, setMock] = useState<MockId>(MOCK_IDS[0]);
  const [practice, setPractice] = useState<{ items: ReturnType<typeof practiceBank>; timed: boolean; saved?: RecordData; guided?: boolean } | null>(() => {
    if (!window.location.search.includes("retry=")) return null;
    try {
      const ids = JSON.parse(sessionStorage.getItem("exam-lab:retry") ?? "[]");
      if (ids.length) { const items = resolveItems(ids); window.history.replaceState(null, "", window.location.pathname); return {items, timed: false}; }
    } catch { return null; }
    return null;
  });
  const [intro, setIntro] = useState("");

  if (practice) return <ChapterPractice {...practice} />;

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12 text-slate-900">
      <div className="mx-auto max-w-4xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-teal-700">Level I Exam Lab</p>
        <h1 className="my-3 text-3xl font-bold tracking-tight">Choose a practice session</h1>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <a href="?demo" className="rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white hover:bg-teal-800">Try 10 questions</a>
          <span className="text-sm text-slate-600">Untimed · Instant explanations · No sign-up</span>
        </div>
        {window.location.hostname === "anshu9507.github.io" && (
          <a className="mt-4 inline-block text-sm text-teal-800 underline" href="./exam-lab.zip">Download offline ZIP</a>
        )}
        <StudyDashboard open={(items,timed,saved) => {setPractice({items,timed,saved,guided:saved?.guided});window.scrollTo(0,0);}}/>
        <section className="my-8 rounded-2xl bg-slate-900 p-6 text-white">
          <h2 className="text-xl font-semibold">Full mock exam · 2026</h2>
          <p className="mt-2 text-slate-200">Two 135-minute sessions of 90 questions each, with an optional 30-minute break.</p>
          <div className="my-5 flex flex-wrap items-center gap-3">
            <select
              aria-label="Mock exam"
              className="rounded-lg bg-white px-4 py-3 text-slate-900"
              value={mock}
              onChange={event => {setMock(event.target.value as MockId);setIntro("");}}
            >
              {MOCK_IDS.map(id => <option key={id} value={id}>Mock {id.slice(-2)}</option>)}
            </select>
            <a className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-3 hover:bg-teal-600"
              href={`?mock=${mock}`} onClick={e => {e.preventDefault();setIntro(`?mock=${mock}`);}}>Open or resume <ArrowRight size={16} /></a>
            <button
              className="px-3 py-2 underline"
              onClick={() => setIntro(`?mock=${mock}&run=${Date.now()}`)}
            >
              New attempt
            </button>
          </div>
          {intro && <div className="my-4 rounded-xl bg-slate-800 p-4">
            <h3 className="font-semibold">Before opening {mock}</h3>
            <p className="my-2">Session 1 covers Ethics, Quant, Economics, Financial Statement Analysis and Corporate Issuers. Session 2 covers Equity, Fixed Income, Derivatives, Alternatives and Portfolio Management.</p>
            <p className="mb-4">Use the navigator to revisit flagged items. Budget 90 seconds per question. Submission locks a session. The second session starts automatically after the break. Existing timers continue while you are away.</p>
            <a className="rounded-lg bg-teal-700 px-4 py-2" href={intro}>Continue to mock</a>
            <button className="ml-4 underline" onClick={() => setIntro("")}>Cancel</button>
          </div>}
          <p className="text-sm text-slate-300">Mocks mix concept drills with worked cases. Concepts repeat across forms. You can resume saved attempts on this device. Timers keep running when the tab closes.</p>
        </section>
        <AttemptHistory />
        <ChapterMenu start={(items, timed, guided) => { setPractice({ items, timed, guided }); window.scrollTo(0, 0); }} />
        <p className="mt-8 text-sm text-slate-500">Independent study project. No affiliation with CFA Institute.</p>
      </div>
    </main>
  );
}
