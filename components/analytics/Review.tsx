import { useState } from "react";
import { AlertTriangle, Check, ChevronLeft, ChevronRight, Flag, X } from "lucide-react";
import { OPTION_IDS, TOPIC_NAMES, type ModuleId, type TopicId } from "../../types/exam";
import {
  names,
  seconds,
  type Report,
  type Row,
  type Scope,
  type OpenReview,
  filters,
  filterReview,
} from "../../lib/analytics";
import { panel, subtle, heading, button, action, badge } from "./styles";

function WorkedItem({ item }: { item: Row }) {
  const { question, solution, selected } = item;
  return <article className="mt-5 border-t border-slate-200 pt-5">
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm font-bold">{item.session ? `Session ${item.session} · Q${item.localNumber}` : `Question ${item.number}`}</span>
      <span className={badge + (item.outcome === "Correct" ? " bg-teal-50 text-teal-800" :
        item.outcome === "Incorrect" ? " bg-rose-50 text-rose-800" : " bg-slate-100 text-slate-700")}>{item.outcome}</span>
      {item.flagged && <span className={badge + " bg-indigo-50 text-indigo-900"}><Flag size={13}/>Flagged</span>}
      {item.trap && <span className={badge + " bg-amber-50 text-amber-900"}><AlertTriangle size={13}/>Time trap</span>}
      <span className="text-sm text-slate-600">{seconds(item.spent)}</span>
    </div>
    <h3 className="mt-4 font-semibold text-teal-800">{TOPIC_NAMES[question.topicId]} · {question.chapter}</h3>
    <p className="my-4 whitespace-pre-line text-base leading-7">{question.stem}</p>
    {question.exhibits?.map((e,i) => <div key={i} className="mb-4 overflow-auto">
      <table className="w-full max-w-3xl text-right text-sm">
        <caption className="mb-2 text-left font-semibold">{e.caption}</caption>
        <thead><tr>{e.columns.map((v,j) => <th key={j} className="border border-slate-200 bg-slate-100 p-2 first:text-left">{v}</th>)}</tr></thead>
        <tbody>{e.rows.map((row,j) => <tr key={j}>{row.map((v,k) =>
          <td key={k} className="border border-slate-200 p-2 first:text-left">{typeof v === "number" ? v.toLocaleString("en-US",{maximumFractionDigits:10}) : v}</td>)}</tr>)}</tbody>
      </table>
    </div>)}
    <p className="mb-3 text-sm font-semibold">Your answer {selected ?? "—"} · Correct answer {solution.correctOption}</p>
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <div className="space-y-3">
        {OPTION_IDS.map(opt => {
          const right = opt === solution.correctOption;
          const chosen = opt === selected;
          return <div key={opt} className={`rounded-xl border p-4 ${right ? "border-teal-300 bg-teal-50" : chosen ? "border-rose-300 bg-rose-50" : "border-slate-200"}`}>
            <div className="flex items-start gap-2">
              <b>{opt}.</b><b className="flex-1">{question.options[opt]}</b>
              {right ? <Check size={18} aria-label="Correct" className="text-teal-800"/> : chosen ? <X size={18} aria-label="Incorrect" className="text-rose-700"/> : null}
            </div>
            <p className="mt-1 text-sm leading-6 text-slate-700">{solution.optionExplanations?.[opt]}</p>
          </div>;
        })}
      </div>
      <div className="rounded-xl bg-slate-50 p-5">
        <h4 className="font-semibold">Step-by-step solution</h4>
        <a className="text-sm text-teal-800 underline" target="_blank" rel="noreferrer"
          href={"https://github.com/anshu9507/cfa-level-1-exam-simulator/issues/new?title=" + encodeURIComponent("Question review · " + question.id)}>
          Report a question on GitHub
        </a>
        {solution.keyRule && <p className="mt-3 break-words rounded-lg border border-slate-200 bg-white p-3 text-sm font-medium leading-6">{solution.keyRule}</p>}
        {solution.steps?.length ? <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 marker:font-semibold marker:text-teal-700">
          {solution.steps.map((step,i) => <li key={i}>{step}</li>)}</ol> :
          <p className="mt-3 whitespace-pre-line leading-6">{solution.explanation}</p>}
      </div>
    </div>
  </article>;
}

export function Review({ report, scope, change }: { report: Report; scope: Scope; change: OpenReview }) {
  const [index, setIndex] = useState(0);
  const rows = filterReview(report.rows, scope);
  const item = rows[index];
  return <div className={panel + " p-5 sm:p-6"}>
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h2 className={heading}>Solution review</h2>
      <div className="flex max-w-full flex-wrap gap-2">
        <select aria-label="Topic filter" className={button + " max-w-full"} value={scope.topic ?? ""}
          onChange={e => change({filter:scope.filter,topic:e.target.value as TopicId || undefined})}>
          <option value="">All topics</option>
          {report.topics.map(t => <option key={t.topic} value={t.topic}>{TOPIC_NAMES[t.topic]}</option>)}
        </select>
        <select aria-label="Chapter filter" value={scope.moduleId ?? ""} className={button + " max-w-full sm:max-w-72"}
          onChange={e => change({ ...scope, moduleId:e.target.value as ModuleId || undefined })}>
          <option value="">All chapters</option>
          {report.chapters.filter(c => !scope.topic || scope.topic === c.topic).map(c =>
            <option key={c.moduleId} value={c.moduleId}>{c.chapter}</option>)}
        </select>
      </div>
    </div>
    <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Review filters">
      {filters.map(f => <button key={f} type="button" aria-pressed={scope.filter === f}
        className={scope.filter === f ? action : button}
        onClick={() => change({ ...scope, filter:f })}>
        {f === "Slowest" ? "Slowest (>90s)" : f} · {filterReview(report.rows,{ ...scope,filter:f }).length}
      </button>)}
    </div>
    {item ? <>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <select
          className={button + " max-w-full"}
          aria-label="Choose question"
          value={index}
          onChange={e => setIndex(Number(e.target.value))}
        >
          {rows.map((row,i) => <option key={row.id} value={i}>
            Q{row.number} · {names[row.question.topicId]} · {row.outcome} · {seconds(row.spent)}
          </option>)}
        </select>
        <div className="flex items-center gap-3 text-sm">
          <button
            className={button}
            aria-label="Previous solution"
            disabled={index === 0}
            onClick={() => setIndex(index-1)}
          ><ChevronLeft size={16}/></button>
          <span aria-live="polite">{index+1} of {rows.length}</span>
          <button
            className={button}
            aria-label="Next solution"
            disabled={index === rows.length-1}
            onClick={() => setIndex(index+1)}
          ><ChevronRight size={16}/></button>
        </div>
      </div>
      <WorkedItem item={item}/>
    </> : <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-4">
      <p className={subtle}>No questions match these filters.</p>
      <button className={button} onClick={() => change({filter:"All"})}>Show all questions</button>
    </div>}
  </div>;
}
