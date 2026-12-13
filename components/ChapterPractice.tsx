import { useEffect, useRef, useState } from "react";
import { mockQuestions, mockSolutions, releaseVersion } from "../data/mockQuestions";
import { EMPTY, updateResponse, type Action } from "../lib/session";
import { clock } from "../lib/time";
import type { PracticeAttempt, QuestionResponse } from "../types/exam";
import { QuestionPanel } from "./exam/QuestionPanel";
import AnalyticsDashboard from "./AnalyticsDashboard";

const LIMIT_MS = 90_000;

export default function ChapterPractice({ index, timed }: { index: number; timed: boolean }) {
  const question = mockQuestions[index];
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(startedAt);
  const [response, setResponse] = useState<QuestionResponse>({ ...EMPTY, visitCount: 1 });
  const [finished, setFinished] = useState(false);
  const lastTick = useRef(startedAt);
  const deadline = timed ? startedAt + LIMIT_MS : Infinity;

  useEffect(() => {
    if (finished) return;
    let focused = document.hasFocus();
    function tick() {
      const end = Math.min(Date.now(), deadline);
      const elapsed = Math.max(0, end - lastTick.current);
      lastTick.current = end;
      if (focused) {
        setResponse(previous => ({ ...previous, timeSpentMs: previous.timeSpentMs + elapsed }));
      }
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
  }, [deadline, finished]);

  function dispatch(action: Action) {
    const instant = Math.min(Date.now(), deadline);
    if (instant >= deadline || action.type === "submit") {
      const elapsed = Math.max(0, instant - lastTick.current);
      lastTick.current = instant;
      setResponse(previous => ({ ...previous, timeSpentMs: previous.timeSpentMs + elapsed }));
      setNow(instant);
      setFinished(true);
      return;
    }
    setResponse(previous => updateResponse(previous, action, instant));
  }

  if (finished) {
    // All correlated IDs come from the same chapter.
    const attempt = {
      id: `attempt:chapter:${startedAt}`,
      kind: "practice",
      userId: "user:local",
      contentVersion: releaseVersion,
      topicId: question.topicId,
      moduleId: question.moduleId,
      testId: `test:${question.moduleId.slice(3)}:${timed ? "timed" : "practice"}`,
      questionOrder: [question.id],
      responses: { [question.id]: response },
      startedAtMs: startedAt,
      updatedAtMs: now,
      state: timed
        ? { phase: "completed", mode: "timed", endedAtMs: now, deadlineMs: deadline,
            reason: now >= deadline ? "time-expired" : "submitted" }
        : { phase: "completed", mode: "untimed", endedAtMs: now, deadlineMs: null, reason: "submitted" },
    } as const as PracticeAttempt;

    return (
      <AnalyticsDashboard
        title={question.chapter}
        attempt={attempt}
        questions={[question]}
        solutions={[mockSolutions[index]]}
      />
    );
  }

  return (
    <main className="cfa-cbt min-h-screen bg-slate-100">
      <header>
        <a className="underline" href="?">All tests</a>
        <span>{question.chapter}</span>
        <strong role="timer">{timed ? clock(Math.ceil((deadline - now) / 1000)) : "Untimed"}</strong>
      </header>
      <div className="mx-auto max-w-4xl p-5">
        <QuestionPanel
          question={question}
          response={response}
          dispatch={dispatch}
          number={1}
          count={1}
        />
        <button className="cb-primary mt-5" onClick={() => dispatch({ type: "submit" })}>Submit answer</button>
      </div>
    </main>
  );
}
