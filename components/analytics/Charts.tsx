import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowDown, Clock3, Flag } from "lucide-react";
import { TOPIC_NAMES } from "../../types/exam";
import {
  pct,
  ratio,
  seconds,
  weightText,
  type Report,
  type OpenReview,
} from "../../lib/analytics";
import { panel, subtle, heading, button } from "./styles";

function Breakdown({ report, open }: { report: Report; open: OpenReview }) {
  const { correct, incorrect, skipped, total } = report.overall;
  const pieces = [
    { name: "Correct", value: correct, fill: "#0f766e" },
    { name: "Incorrect", value: incorrect, fill: "#e25a48" },
    { name: "Skipped", value: skipped, fill: "#cbd5e1" },
  ];
  return <section className={panel + " p-5 sm:p-6"}>
    <h2 className={heading}>Attempt breakdown</h2>
    <p className={subtle}>Every assigned question counts once.</p>
    <div className="relative mx-auto h-52 max-w-xs" data-testid="breakdown-chart">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={pieces.filter(p => p.value > 0)} dataKey="value" nameKey="name" innerRadius="68%"
            outerRadius="95%" startAngle={90} endAngle={-270} isAnimationActive={false} strokeWidth={2} />
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
        <strong className="text-3xl font-semibold">{total}</strong><span className={subtle}>questions</span>
      </div>
    </div>
    <dl className="space-y-2">
      {pieces.map(p => <div key={p.name} className="flex items-center justify-between text-sm">
        <dt className="flex items-center gap-2"><i className="size-2.5 rounded-full" style={{ backgroundColor: p.fill }} />{p.name}</dt>
        <dd><b>{p.value}</b> <span className="ml-2 inline-block w-16 text-right text-slate-500">{pct(ratio(p.value, total))}</span></dd>
      </div>)}
    </dl>
    <button
      type="button"
      onClick={() => open({ filter: "Flagged" })}
      className="mt-4 flex w-full items-center gap-3 rounded-xl bg-indigo-50 p-3 text-left text-sm text-indigo-950 hover:bg-indigo-100"
    >
      <Flag size={16}/><span className="flex-1"><b>Flagged conversion</b><br/>{report.converted} of {report.flagged} correct</span>
      <strong className="text-lg">{pct(report.conversion)}</strong>
    </button>
  </section>;
}

export function Charts({ report, open }: { report: Report; open: OpenReview }) {
  const ticks = { fontSize: 12, fill: "#475569" };
  const { traps, excess } = report.overall;
  return <>
    <div className="grid gap-4 lg:grid-cols-3">
      <section className={panel + " p-5 sm:p-6 lg:col-span-2"}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className={heading}>Accuracy by topic</h2>
          <span className="flex items-center gap-2 text-xs font-semibold text-amber-800">
            <i className="w-6 border-t-2 border-dashed border-amber-600"/>70% practice target
          </span>
        </div>
        <p className={subtle}>Correct answers as a share of attempted questions.</p>
        <div className="mt-4 h-[365px] min-w-0" data-testid="accuracy-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={report.topics}
              layout="vertical"
              margin={{ left: 0, top: 3, right: 18, bottom: 3 }}
            >
              <CartesianGrid horizontal={false} stroke="#e2e8f0" strokeDasharray="3 4" />
              <XAxis
                type="number"
                domain={[0,100]}
                ticks={[0,25,50,75,100]}
                unit="%"
                tick={ticks}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={88}
                interval={0}
                tick={ticks}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip cursor={{ fill: "#f1f5f9" }}/>
              <Bar
                name="Accuracy"
                unit="%"
                dataKey="percent"
                barSize={17}
                fill="#0f766e"
                radius={[0,5,5,0]}
                isAnimationActive={false}
              />
              <ReferenceLine x={70} stroke="#b45309" strokeWidth={2} strokeDasharray="5 4" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <Breakdown report={report} open={open}/>
    </div>
    <section className={panel + " p-5 sm:p-6"}>
      <div className="flex flex-wrap justify-between gap-3">
        <div><h2 className={heading}>Time vs. accuracy</h2>
          <p className={subtle}>Average focused seconds per visited question, including revisits.</p>
        </div>
        <button type="button" className={button} onClick={() => open({ filter: "Time traps" })}>
          <Clock3 size={16}/>{traps} time {traps === 1 ? "trap" : "traps"}<ArrowDown size={15}/>
        </button>
      </div>
      <div className="my-4 flex flex-wrap gap-5 text-xs font-medium text-slate-600">
        <span className="flex items-center gap-2"><i className="size-3 rounded-sm bg-blue-500"/>Time · left axis</span>
        <span className="flex items-center gap-2"><i className="h-1 w-5 bg-teal-700"/>Accuracy · right axis</span>
        <span className="flex items-center gap-2"><i className="w-6 border-t-2 border-dashed border-amber-600"/>90s pace</span>
      </div>
      <div className="overflow-x-auto">
        <div className="h-64 min-w-[610px]" data-testid="time-chart">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={report.topics} margin={{ left: 0, right: 0, top: 12, bottom: 6 }}>
              <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 4"/>
              <XAxis dataKey="short" interval={0} tick={ticks} axisLine={false} tickLine={false}/>
              <YAxis
                yAxisId="time"
                domain={[0, "auto"]}
                tick={ticks}
                unit="s"
                width={60}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                yAxisId="rate"
                orientation="right"
                domain={[0,100]}
                unit="%"
                width={50}
                tick={ticks}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                labelFormatter={label => report.topics.find(t => t.short === label)?.name ?? String(label)}
              />
              <Bar
                yAxisId="time"
                dataKey="mean"
                name="Average time"
                unit="s"
                maxBarSize={36}
                radius={[5,5,0,0]}
                fill="#3b82f6"
                isAnimationActive={false}
              />
              <ReferenceLine
                yAxisId="time"
                y={90}
                ifOverflow="extendDomain"
                stroke="#b45309"
                strokeWidth={2}
                strokeDasharray="5 4"
              />
              <Line yAxisId="rate" dataKey="percent" name="Accuracy" unit="%" type="linear" stroke="#0f766e" strokeWidth={3}
                dot={{ fill:"#fff", strokeWidth:2, r:4 }} isAnimationActive={false}/>
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-950">
        <b>Time traps</b> are incorrect answers that took over 90 seconds.
        {traps > 0 ? <> You spent <b>{seconds(excess)}</b> beyond that limit.
          <div className="mt-2 flex flex-wrap gap-2">{report.topics.filter(t => t.traps).map(t =>
            <button className="rounded-md border border-amber-300 bg-white px-2 py-1 hover:underline" key={t.topic}
              onClick={() => open({ filter: "Time traps", topic: t.topic })}>{t.name} · {t.traps}</button>)}</div>
        </> : " None recorded."}
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-semibold text-slate-700">Topic scores, weights and timing</summary>
        <div className="overflow-x-auto">
          <table className="mt-3 w-full min-w-[740px] text-right text-sm">
            <thead className="bg-slate-50 text-slate-600"><tr>
              {["Topic", "Weight", "Right", "Wrong", "Skipped", "Accuracy", "Avg. time", "Traps"].map(v =>
                <th className="p-2 first:text-left" key={v}>{v}</th>)}
            </tr></thead>
            <tbody>{report.topics.map(t => <tr key={t.topic} className="border-b border-slate-100">
              <th className="p-2 text-left font-medium"><button className="hover:underline" onClick={() => open({topic:t.topic,filter:"All"})}>
                {TOPIC_NAMES[t.topic]} ({t.short})</button></th>
              {[weightText(t.topic),t.correct,t.incorrect,t.skipped,pct(t.accuracy),seconds(t.avg),t.traps].map((v,i) =>
                <td key={i} className="p-2">{v}</td>)}
            </tr>)}</tbody>
          </table>
        </div>
      </details>
    </section>
  </>;
}
