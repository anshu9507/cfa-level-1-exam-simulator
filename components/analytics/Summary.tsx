import { type ReactNode } from "react";
import { Clock3, Flag, Medal, Target, TrendingUp } from "lucide-react";
import { pct, duration, type Report } from "../../lib/analytics";
import { panel, subtle } from "./styles";

function Metric({ title, icon, children, note }: {
  title: string; icon: ReactNode; children: ReactNode; note: string;
}) {
  return <div className={panel + " p-5"}>
    <div className="flex items-center justify-between gap-2 text-sm font-medium text-slate-600">{title}{icon}</div>
    <div className="my-2 text-3xl font-semibold tracking-tight text-slate-950">{children}</div>
    <p className={subtle}>{note}</p>
  </div>;
}

export function Summary({ report }: { report: Report }) {
  const overall = report.overall;
  const gap = report.targetCount - overall.correct;
  return <section aria-label="Executive summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
    <Metric
      title="Total score"
      icon={<Target size={18}/>}
      note={`${overall.correct} of ${overall.total} correct`}
    >{pct(overall.score)}</Metric>
    <Metric
      title="Accuracy"
      icon={<TrendingUp size={18}/>}
      note={`${overall.answered} attempted · ${overall.skipped} skipped`}
    >{pct(overall.accuracy)}</Metric>
    <Metric title="Completion" icon={<Medal size={18}/>} note={overall.answered + " of " + overall.total + " answered"}>
      {pct(100 * overall.answered / overall.total)}
    </Metric>
    <Metric
      title="Time taken"
      icon={<Clock3 size={18}/>}
      note={report.allotted === null ? "Untimed practice" : `of ${duration(report.allotted)} allotted`}
    >
      <span className="text-2xl">{duration(report.elapsed)}</span>
    </Metric>
    <Metric
      title="Practice result"
      icon={<Flag size={18}/>}
      note={overall.insufficient ? "At least five answers needed" : gap > 0 ? `${gap} more correct to reach 70%` : `${-gap} above the ${report.targetCount}-answer target`}
    >
      <span
        className={`block text-xl ${report.band === "Pass" ? "text-teal-700" : report.band === "Borderline" ? "text-amber-700" : "text-rose-700"}`}
      >{report.band}</span>
    </Metric>
  </section>;
}
