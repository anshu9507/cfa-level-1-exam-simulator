import { useState } from "react";
import type { MockAttempt, QuestionId } from "../../types/exam";
import { status, labels } from "../../lib/session";
import { secondsSpent } from "../../lib/time";

export function Navigator({ ids, active, attempt, jump }: {
  ids: readonly QuestionId[]; active: QuestionId; attempt: MockAttempt; jump: (id: QuestionId) => void;
}) {
  const [filter, setFilter] = useState("All");
  const answered = ids.filter(id => attempt.responses[id]?.selectedOption).length;
  return <section aria-label="Question navigator" className="cb-nav">
    <div className="cb-row cb-between"><h2>Question navigator</h2><b>{answered} / {ids.length}</b></div>
    <progress value={answered} max={ids.length} aria-label="Answered questions" />
    <div className="cb-row cb-wrap">
      {["All","Unanswered","Flagged"].map(f => <button key={f} aria-pressed={filter === f}
        className={filter === f ? "cb-primary" : ""} onClick={() => setFilter(f)}>{f}</button>)}
      {filter === "Unanswered" && answered === ids.length && <span>All answered</span>}
      {filter === "Flagged" && !ids.some(id => attempt.responses[id]?.flagged) && <span>No flags</span>}
    </div>
    <div className="cb-grid">
      {ids.map((id, i) => {
        const response = attempt.responses[id];
        if ((filter === "Flagged" && !response?.flagged) || (filter === "Unanswered" && response?.selectedOption)) return null;
        const kind = status(response);
        const name = `Question ${i + 1}, ${labels[kind]}, ${secondsSpent(response)} seconds`;
        return <button key={id} data-status={kind} title={name} aria-label={name}
          aria-current={active === id ? "step" : undefined} onClick={() => jump(id)}>
          {i + 1}{response?.flagged && <span aria-hidden="true" />}
        </button>;
      })}
    </div>
    <div className="cb-legend">
      {(Object.keys(labels) as (keyof typeof labels)[]).map(k =>
        <div key={k}><i data-status={k} />{labels[k]}</div>)}
    </div>
  </section>;
}
