"use client";

import { useMemo } from "react";
import { AlertTriangle, ChevronRight, CircleCheck, Coffee } from "lucide-react";
import { storagePrefix } from "../lib/attempts";
import { EXAM_RULES, type Question, type QuestionId } from "../types/exam";
import { useSimulator, type SimulatorConfig } from "../hooks/useSimulator";
import { clock } from "../lib/time";
import { SessionScreen } from "./exam/SessionScreen";

export interface ExamSimulatorProps extends SimulatorConfig {
  questions: readonly Question[];
}

function Runner({ config, storageKey, order, bank }: {
  config: ExamSimulatorProps; storageKey: string; order: QuestionId[]; bank: Map<QuestionId, Question>;
}) {
  const { exam } = config;
  const { snapshot, error, offline, dispatch } = useSimulator(config, storageKey, order);
  if (error) return <div role="alert" className="cb-center"><AlertTriangle /><p>{error}</p></div>;
  if (!snapshot) return <p className="cb-center" role="status">Opening exam…</p>;
  const { attempt } = snapshot, { state } = attempt;
  const warning = offline && <div className="cb-alert" role="alert">Saving is unavailable. Keep this tab open or your progress may be lost.</div>;
  const title = <div className="cb-title"><span>LEVEL I &nbsp; / &nbsp; EXAM SIMULATOR</span><strong>{exam.title}</strong></div>;
  if (state.phase === "session") return <>{warning}<SessionScreen key={state.session} exam={exam}
    snapshot={snapshot} bank={bank} dispatch={dispatch} title={title} offline={offline} /></>;
  if (state.phase === "break") return <>{warning}<header>{title}</header>
    <div className="cb-center"><div className="cb-card cb-summary">
      <Coffee className="cb-big" /><h1>Session break</h1>
      <p>Session 1 {state.first.reason === "time-expired" ? "was submitted automatically" : "is complete"}. Its answers are locked.</p>
      <strong className="cb-count" role="timer">{clock(Math.ceil((state.deadlineMs - attempt.updatedAtMs) / 1000))}</strong>
      <p>Session 2 starts automatically when the break ends, even if this tab is closed.</p>
      <button className="cb-primary" onClick={() => dispatch({ type: "resume" })}>Resume Session 2 Now <ChevronRight /></button>
    </div></div></>;
  if (state.phase === "completed") return <>{warning}<header>{title}</header>
    <div className="cb-center"><div className="cb-card cb-summary">
      <CircleCheck className="cb-big" /><h1>Exam submitted</h1>
      <p>Both sessions are locked. You answered {order.filter(id => attempt.responses[id]?.selectedOption).length} of {order.length} questions.</p>
      {[state.first, state.second].map(r => <p key={r.session}>Session {r.session} · {r.reason === "submitted" ? "Submitted" : "Time expired"} · {clock((r.endedAtMs-r.startedAtMs)/1000)}</p>)}
      <p className="cb-muted">Tab switches recorded: {snapshot.switches}</p>
    </div></div></>;
  return <p>This attempt is closed.</p>;
}

export function ExamSimulator(props: ExamSimulatorProps) {
  const { exam, questions, userId = "user:local", attemptId, contentVersion } = props;
  const storageKey = storagePrefix(userId) + attemptId;
  const data = useMemo(() => {
    const bank = new Map<QuestionId, Question>();
    const order = exam.sessions.flatMap(s => [...s.questionIds]);
    const wanted = new Set<QuestionId>(order);
    for (const q of questions) {
      if (!wanted.has(q.id)) continue;
      if (bank.has(q.id)) return null;
      bank.set(q.id, q);
    }
    if (wanted.size !== order.length || bank.size !== order.length ||
        exam.sessions.some((s, i) => s.session !== i + 1 ||
          s.durationSeconds !== EXAM_RULES.sessionSeconds || s.questionIds.length !== EXAM_RULES.questionsPerSession ||
          s.questionIds.some(id => !EXAM_RULES.topics[s.session].some(t => t === bank.get(id)?.topicId))) ||
        exam.break.durationSeconds !== EXAM_RULES.breakSeconds) return null;
    return { bank, order };
  }, [exam, questions]);
  return <main
           className="cfa-cbt min-h-screen bg-slate-100 font-sans text-slate-900 antialiased tabular-nums"
         >
    {data ? <Runner
              key={JSON.stringify([storageKey, exam.id, contentVersion])}
              config={props}
              storageKey={storageKey}
              {...data}
            />
      : <p className="cb-center" role="alert">Exam data is incomplete. Check the two 90-question sessions and the question bank.</p>}
  </main>;
}

export default ExamSimulator;
