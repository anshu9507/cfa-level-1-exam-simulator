"use client";

import { useEffect, useMemo, useState } from "react";
import { validRun } from "../lib/attempts";
import QuickDemo from "./QuickDemo";
import StudyMenu from "./StudyMenu";
import AnalyticsDashboard from "./AnalyticsDashboard";
import ExamSimulator from "./ExamSimulator";
import { generateMockForm } from "../data/mockQuestions";
import { MOCK_IDS } from "../types/exam";
import type { AttemptId, MockAttempt, MockId } from "../types/exam";

function MockAttemptPage({ mock, run }: { mock: MockId; run: string }) {
  const [completed, setCompleted] = useState<MockAttempt | null>(null);
  const { exam, questions, solutions, version } = useMemo(() => generateMockForm(mock), [mock]);
  const attemptId: AttemptId = `attempt:${version}:${mock}:${run}`;
  useEffect(() => {
    if (completed) window.scrollTo(0, 0);
  }, [completed]);

  if (completed) {
    return (
      <AnalyticsDashboard
        attempt={completed}
        exam={exam}
        questions={questions}
        solutions={solutions}
      />
    );
  }
  return (
    <ExamSimulator
      exam={exam}
      questions={questions}
      contentVersion={version}
      attemptId={attemptId}
      onComplete={setCompleted}
      onRestoreCompleted={setCompleted}
    />
  );
}

// Read the query after hydration so the same entry point works from a local HTML file.
export default function ExamApp() {
  const [query, setQuery] = useState<URLSearchParams | null>(null);

  useEffect(() => {
    setQuery(new URLSearchParams(window.location.search));
  }, []);

  if (!query) return <p role="status" className="p-8">Opening practice…</p>;

  if (query.has("demo")) return <QuickDemo />;
  const mock = MOCK_IDS.find(id => id === query.get("mock"));
  if (!mock) return <StudyMenu />;

  const requested = query.get("run") ?? "";
  const run = validRun(requested) ? requested : "1";
  return <MockAttemptPage key={`${mock}:${run}`} mock={mock} run={run} />;
}
