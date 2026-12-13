import { useState, type ReactNode } from "react";
import {
  AlertTriangle,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Grid3X3,
  NotebookPen,
  ShieldCheck,
  X,
} from "lucide-react";
import type { MockExam, Question, QuestionId } from "../../types/exam";
import { currentId, EMPTY, type Dispatch, type Snapshot } from "../../lib/session";
import { clock } from "../../lib/time";
import { Modal } from "./Modal";
import { Navigator } from "./Navigator";
import { CalculatorPanel } from "./CalculatorPanel";
import { QuestionPanel } from "./QuestionPanel";

type Tool = "calculator" | "notes" | "grid" | "submit" | null;

export function SessionScreen({ exam, snapshot, bank, dispatch, title, offline }: {
  exam: MockExam; snapshot: Snapshot; bank: Map<QuestionId, Question>; dispatch: Dispatch; title: ReactNode; offline: boolean;
}) {
  const [tool, setTool] = useState<Tool>(null);
  const [large,setLarge] = useState(false);
  const { attempt, notices } = snapshot;
  const { state, responses } = attempt;
  if (state.phase !== "session") return null;
  const id = currentId(state)!;
  const question = bank.get(id)!;
  const ids: readonly QuestionId[] = exam.sessions[state.session - 1]!.questionIds;
  const index = ids.indexOf(id);
  const last = index === ids.length - 1;
  const left = Math.max(0, Math.ceil((state.deadlineMs - attempt.updatedAtMs) / 1000));
  const answered = ids.filter(i => responses[i]?.selectedOption).length;
  const flagged = ids.filter(i => responses[i]?.flagged).length;
  const close = () => setTool(null);
  const jump = (next: QuestionId) => {
    dispatch({ type: "visit", id: next });
    close();
    requestAnimationFrame(() => {
      const heading = document.getElementById("cb-question-heading");
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: "nearest" });
    });
  };
  const navigator = <Navigator ids={ids} active={id} attempt={attempt} jump={jump} />;
  const alerts = notices.length > 0 && <div role="alert" className="cb-alert">
    <AlertTriangle /><span>{notices.join(" ")}</span>
    <button
      className="cb-icon"
      aria-label="Dismiss alert"
      onClick={() => dispatch({ type: "dismiss" })}
    ><X /></button>
  </div>;
  const toolTitle = (label: string) => <div className="cb-row">{label}<span className="cb-clock">{clock(left)}</span></div>;
  return <>
    <div className="cb-sticky">
    <header>
      <div className="cb-row cb-wrap">{title}<span className="cb-badge">Session {state.session}</span></div>
      <div className="cb-row cb-head-actions">
        <div className={`cb-row cb-timer ${left <= 300 ? "cb-danger" : left <= 1800 ? "cb-low" : ""}`}>
          <Clock3 /><span><small>Time remaining</small><strong role="timer">{clock(left)}</strong></span>
        </div>
        <button className="cb-submit" onClick={() => setTool("submit")}>Submit Session</button>
      </div>
    </header>
    {!tool && alerts}
    </div>
    <div className="cb-tools cb-row cb-wrap">
      <button onClick={() => setTool("calculator")}><Calculator />Calculator</button>
      <button onClick={() => setTool("notes")}><NotebookPen />Scratchpad</button>
      <button aria-pressed={large} onClick={() => setLarge(!large)}>Larger text</button>
      {document.fullscreenEnabled && <button onClick={() => {
        if (document.fullscreenElement) void document.exitFullscreen();
        else void document.documentElement.requestFullscreen().catch(() => {});
      }}>Toggle fullscreen</button>}
      <button className="cb-compact" onClick={() => setTool("grid")}><Grid3X3 />Navigator</button>
      <span className="cb-row cb-muted cb-wide"><ShieldCheck />{offline ? "In memory only" : "Autosave on"} · Tab switches: {snapshot.switches}</span>
    </div>
    <div className={large ? "cb-layout cb-large" : "cb-layout"}>
      <QuestionPanel
        key={id}
        question={question}
        number={index+1}
        count={ids.length}
        response={responses[id] ?? EMPTY}
        dispatch={dispatch}
      />
      <aside className="cb-card cb-wide">{navigator}</aside>
    </div>
    <footer className="cb-row cb-between">
      <button disabled={index === 0} onClick={() => jump(ids[index-1]!)}><ChevronLeft />Previous</button>
      <span className="cb-muted">{answered} answered · {flagged} flagged</span>
      <button className="cb-primary" onClick={() => last ? setTool("submit") : jump(ids[index+1]!)}>
        {last ? "Review & submit" : "Next"}<ChevronRight />
      </button>
    </footer>
    <Modal title="Calculator" open={tool === "calculator"} close={close}>
      {tool === "calculator" && alerts}{toolTitle("Time remaining")}<CalculatorPanel />
    </Modal>
    <Modal title="Digital scratchpad" open={tool === "notes"} close={close}>
      {tool === "notes" && alerts}{toolTitle("Time remaining")}
      <p>Notes stay available throughout this session and are cleared on submission.</p>
      <textarea aria-label="Session notes" rows={11} spellCheck={false} maxLength={20000} value={snapshot.scratch}
        onChange={e => dispatch({ type: "notes", text: e.target.value })} />
      <div className="cb-row cb-between"><span>{snapshot.scratch.length.toLocaleString("en-US")} / 20,000</span>
        <button className="cb-primary" onClick={close}><Check />Done</button></div>
    </Modal>
    <Modal title="Jump to question" open={tool === "grid"} close={close}>
      {tool === "grid" && alerts}{toolTitle("Time remaining")}{tool === "grid" && navigator}
    </Modal>
    <Modal title={`Submit Session ${state.session}?`} open={tool === "submit"} close={close}>
      {tool === "submit" && alerts}{toolTitle("Time remaining")}
      <p><b>{answered} answered · {ids.length-answered} unanswered · {flagged} flagged</b></p>
      <p>Submitting locks your answers and clears your session notes. {state.session === 1 ? "Your 30-minute break will begin." : "This will finish the exam."}</p>
      <div className="cb-row cb-wrap">
        <button onClick={close}>Keep working</button>
        <button className="cb-primary" onClick={() => dispatch({ type: "submit" })}>Confirm submission</button>
      </div>
      {tool === "submit" && <div className="cb-review">{navigator}</div>}
    </Modal>
  </>;
}
