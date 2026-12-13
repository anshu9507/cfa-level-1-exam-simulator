"use client";

import { useMemo, useState, useRef } from "react";
import { ArrowDown, RotateCcw } from "lucide-react";
import { MOCK_IDS, type MockExam } from "../types/exam";
import {
  buildAnalytics,
  type Report,
  type Scope,
  type AnalyticsDashboardProps,
} from "../lib/analytics";
import { panel, subtle, heading, button, action } from "./analytics/styles";
import { Summary } from "./analytics/Summary";
import { Charts } from "./analytics/Charts";
import { Diagnostics } from "./analytics/Diagnostics";
import { Review } from "./analytics/Review";

function ReportView({ report, title, exam }: { report: Report; title: string; exam?: MockExam }) {
  const [scope, setScope] = useState<Scope>({ filter:"All" });
  const [revision, setRevision] = useState(0);
  const [nextMock, setNextMock] = useState(exam?.id ?? MOCK_IDS[0]);
  const [notice, setNotice] = useState("");
  function retry(group: "Incorrect" | "Skipped" | "Flagged") {
    const ids = report.rows.filter(r => group === "Flagged" ? r.flagged : r.outcome === group).map(r => r.id);
    try {
      sessionStorage.setItem("exam-lab:retry", JSON.stringify(ids));
      window.location.assign("?retry=" + Date.now());
    } catch { setNotice("Enable session storage to start a retry."); }
  }
  const anchor = useRef<HTMLElement>(null);
  function change(selection: Scope) {
    setScope(selection);
    setRevision(v => v+1);
  }
  function open(selection: Scope) {
    change(selection);
    requestAnimationFrame(() => {
      anchor.current?.focus({preventScroll:true});
      anchor.current?.scrollIntoView({block:"start"});
    });
  }
  return <main
           className="min-h-screen bg-slate-50 pb-14 font-sans text-slate-900 antialiased tabular-nums"
         >
    <header className="bg-[#112f4a] text-white">
      <div
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-4 py-7 sm:px-8"
      >
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest text-teal-200">{title} · Exam submitted</div>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Performance report</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <a className="underline" href="?">All tests</a>
          {!!report.overall.incorrect && <button className={action} onClick={() => open({filter:"Incorrect"})}>Review mistakes <ArrowDown size={16}/></button>}
          <button className={button} onClick={() => open({filter:"All"})}>All solutions</button>
        </div>
      </div>
    </header>
    <div className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-8">
      <Summary report={report}/>
      <div className="flex flex-wrap gap-3">
        {!!report.overall.incorrect && <button className={action} onClick={() => retry("Incorrect")}>Retry incorrect ({report.overall.incorrect})</button>}
        {!!report.overall.skipped && <button className={button} onClick={() => retry("Skipped")}>Practise skipped ({report.overall.skipped})</button>}
        {!!report.flagged && <button className={button} onClick={() => retry("Flagged")}>Redo flagged ({report.flagged})</button>}
        {notice && <p role="status">{notice}</p>}
      </div>
      <div className="text-sm leading-6 text-slate-600">
        <p>70% is a practice benchmark. CFA Institute sets the official passing standard separately. Topic and chapter ratings require at least five attempted questions.</p>
        <details className="mt-1">
          <summary className="cursor-pointer font-semibold text-teal-800">How this report is calculated</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Score counts all questions. Accuracy counts only attempted questions. A dash means there is no sample.</li>
            <li>Pass starts at 70%. Borderline is 60% to below 70%. Needs Improvement is below 60%. Thresholds use unrounded values.</li>
            <li>Elapsed time excludes the break. Topic averages divide total focused time by visited questions. Flagged conversion includes unanswered flags.</li>
            <li>Priority uses the midpoint of each <a className="underline" href="https://www.cfainstitute.org/programs/cfa-program/candidate-resources/level-i-exam" target="_blank" rel="noreferrer">2026 Level I weight range</a>, then the lower chapter score. Weights do not change marks.</li>
            <li>Mocks use separate prompts. Exercises share underlying ideas. Familiarity with repeated concepts may raise later scores.</li>
          </ul>
        </details>
      </div>
      <Charts report={report} open={open}/>
      <Diagnostics report={report} open={open}/>
      <section
        ref={anchor}
        tabIndex={-1}
        aria-label="Question review"
        className="scroll-mt-4 focus:outline-none"
      >
        <Review key={revision} report={report} scope={scope} change={change}/>
      </section>
      {exam && <footer className={panel + " flex flex-wrap items-center justify-between gap-4 p-5"}>
        <div><h2 className={heading}>Start a fresh attempt</h2>
          <p className={subtle}>Your completed attempt stays at this address in this browser.</p></div>
        <div className="flex flex-wrap gap-2">
          <select
            className={button}
            aria-label="Next mock"
            value={nextMock}
            onChange={e => setNextMock(e.target.value as typeof nextMock)}
          >
            {MOCK_IDS.map(id => <option key={id} value={id}>Mock {id.slice(-2)}</option>)}
          </select>
          <button
            className={action}
            onClick={() => window.location.assign(`?mock=${nextMock}&run=${Date.now()}`)}
          >
            <RotateCcw size={15}/>Start mock
          </button>
        </div>
      </footer>}
    </div>
  </main>;
}

export function AnalyticsDashboard({ attempt, exam, questions, solutions, title }: AnalyticsDashboardProps) {
  const result = useMemo(() => {
    try { return { report:buildAnalytics({ attempt, exam, questions, solutions }) }; }
    catch (error) { return { error:error instanceof Error ? error.message : "Unable to verify the answer key." }; }
  }, [attempt, exam, questions, solutions]);
  if (!result.report) return <p role="alert" className="m-6 rounded-xl bg-rose-50 p-5 text-rose-900">{result.error}</p>;
  return <ReportView
           key={attempt.id}
           report={result.report}
           title={title ?? exam?.title ?? "Chapter practice"}
           exam={exam}
         />;
}

export default AnalyticsDashboard;
