import { useEffect, useState } from "react";
import { releaseVersion } from "../data/mockQuestions";
import { recentAttempts, type RecentAttempt } from "../lib/attempts";
import { EXAM_RULES } from "../types/exam";

export default function AttemptHistory() {
  const [history, setHistory] = useState<RecentAttempt[]>([]);

  useEffect(() => {
    function refresh() {
      try {
        setHistory(recentAttempts(window.localStorage, releaseVersion));
      } catch {
        setHistory([]);
      }
    }

    refresh();
    window.addEventListener("pageshow", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  if (!history.length) return null;

  return (
    <section aria-labelledby="recent-title" className="mb-8">
      <h2 id="recent-title" className="text-xl font-semibold">Recent attempts</h2>
      <ul className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {history.map(({ mock, run, answered, updatedAt, complete }) => (
          <li key={mock + run} className="flex flex-wrap items-center gap-3 p-4">
            <div className="mr-auto">
              <p className="font-semibold">Mock {mock.slice(-2)}</p>
              <p className="text-sm text-slate-600">
                {answered} of {2 * EXAM_RULES.questionsPerSession} answered · {new Date(updatedAt).toLocaleString()}
              </p>
            </div>
            <a className="font-medium text-teal-800 underline" href={`?mock=${mock}&run=${run}`}>
              {complete ? "View report" : "Resume"}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
