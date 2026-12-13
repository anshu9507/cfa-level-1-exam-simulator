import { ArrowDown } from "lucide-react";
import { TOPIC_NAMES } from "../../types/exam";
import {
  names,
  pct,
  seconds,
  weight,
  weightText,
  type Report,
  type Chapter,
  type Filter,
  type OpenReview,
  areaAdvice,
} from "../../lib/analytics";
import { panel, subtle, heading, button, badge } from "./styles";

function ChapterRow({ chapter, open }: { chapter: Chapter; open: OpenReview }) {
  const filter: Filter = chapter.traps ? "Time traps" : chapter.incorrect ? "Incorrect" : chapter.skipped ? "Skipped" : "All";
  return <li className="py-4 first:pt-0 last:pb-0">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-slate-500">{names[chapter.topic]} · {weightText(chapter.topic)} exam weight</p>
        <button className="mt-1 text-left font-semibold leading-snug text-slate-900 hover:text-teal-700 hover:underline"
          onClick={() => open({ filter, moduleId:chapter.moduleId, topic:chapter.topic })}>{chapter.chapter}</button>
      </div>
      <span className="shrink-0 text-right font-semibold">{pct(chapter.accuracy)}<small className="block font-normal text-slate-500">{seconds(chapter.avg)}</small></span>
    </div>
    <p className="mt-1 text-xs text-slate-500">{chapter.correct} correct from {chapter.answered} attempts · {chapter.skipped} skipped</p>
    <p className="mt-2 text-sm leading-5 text-slate-700">{areaAdvice(chapter)}</p>
  </li>;
}

function AreaList({ items, open }: { items: Chapter[]; open: OpenReview }) {
  return <ul className="divide-y divide-slate-200">{items.map(chapter =>
    <ChapterRow key={chapter.moduleId} chapter={chapter} open={open}/>)}</ul>;
}

export function Diagnostics({ report, open }: { report: Report; open: OpenReview }) {
  const ranked = [...report.topics].sort((a,b) => weight(b.topic) - weight(a.topic) || a.score - b.score);
  const top = report.priorities[0] ?? report.remaining.find(chapter => chapter.lowCoverage || chapter.traps) ?? report.remaining[0] ?? report.strong[0];
  return <section className="space-y-4">
    <h2 className="text-2xl font-semibold tracking-tight">Study priorities</h2>
    {top && <div className="rounded-2xl bg-slate-900 p-5 text-white sm:p-6">
      <p className="text-xs font-bold uppercase tracking-widest text-teal-300">Next study session</p>
      <h3 className="mt-2 text-lg font-semibold">{TOPIC_NAMES[top.topic]} · {top.chapter}</h3>
      <p className="mt-1 text-sm leading-6 text-slate-200">{areaAdvice(top)}</p>
      <button className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-teal-200 hover:underline"
        onClick={() => open({ filter:"All", topic:top.topic, moduleId:top.moduleId })}>Review this chapter <ArrowDown size={15}/></button>
    </div>}
    <div className="grid gap-4 lg:grid-cols-2">
      {(["priority","strong"] as const).map(group => {
        const fix = group === "priority";
        const chapters = fix ? report.priorities : report.strong;
        const areas = ranked.filter(t => t[group]);
        return <div className={panel + " p-5 sm:p-6"} key={group}>
          <h3 className={heading}>{fix ? "Priority fixes" : "Strong areas"}</h3>
          <p className={subtle + " mt-1"}>{fix ? "Below 60% accuracy, highest exam weight first." :
            "Above 75% accuracy, at most 90s on average and at least 80% attempted."}</p>
          <div className="my-4 flex flex-wrap gap-2">
            {areas.map(t => <button key={t.topic} onClick={() => open({filter:fix ? "Incorrect" : "All",topic:t.topic})}
              className={badge + (fix ? " bg-rose-50 text-rose-800" : " bg-teal-50 text-teal-800")}>
              {t.name} · {pct(t.accuracy)} · {weightText(t.topic)} weight
            </button>)}
            {!areas.length && <p className={subtle}>No full topics in this band.</p>}
          </div>
          <div className="border-t border-slate-200 pt-4">
            <AreaList items={chapters.slice(0,3)} open={open}/>
            {!chapters.length && <p className={subtle}>{fix ? "No attempted chapters below 60%." : "No chapters meet all three criteria yet."}</p>}
            {chapters.length > 3 && <details className="mt-3">
              <summary className="mb-3 cursor-pointer text-sm font-semibold text-teal-800">Show {chapters.length - 3} more chapters</summary>
              <AreaList items={chapters.slice(3)} open={open}/>
            </details>}
          </div>
        </div>;
      })}
    </div>
    {!!report.remaining.length && <details className={panel + " p-5"}>
      <summary className="cursor-pointer font-semibold">Other chapters to practise ({report.remaining.length})</summary>
      <p className={subtle + " my-4"}>Includes unattempted chapters and areas needing more evidence or faster pacing.</p>
      <AreaList items={report.remaining} open={open}/>
    </details>}
  </section>;
}
