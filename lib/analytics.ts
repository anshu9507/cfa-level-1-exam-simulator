import { OPTION_IDS } from "../types/exam.ts";
import type {
  ExamAttempt, MockExam, ModuleId, Question, QuestionId, Solution, TopicId,
} from "../types/exam.ts";

export const TARGET = 70;
export const PACE = 90;

// CFA Institute, Level I exam guide, 2026 weights. The mock uses a custom
// session split, so these ranges are independent of its question counts.
export const WEIGHTS = {
  ethics: [15, 20], quant: [6, 9], economics: [6, 9], fsa: [11, 14],
  "corporate-issuers": [6, 9], equity: [11, 14], "fixed-income": [11, 14],
  derivatives: [5, 8], alternatives: [7, 10], "portfolio-management": [8, 12],
} as const satisfies Record<TopicId, readonly [number, number]>;

export const names: Record<TopicId, string> = {
  ethics: "Ethics", quant: "Quant", economics: "Economics", fsa: "FSA",
  "corporate-issuers": "Corporate", equity: "Equity", "fixed-income": "Fixed income",
  derivatives: "Derivatives", alternatives: "Alternatives", "portfolio-management": "Portfolio",
};
const short: Record<TopicId, string> = {
  ethics: "Eth", quant: "QM", economics: "Eco", fsa: "FSA", "corporate-issuers": "CI",
  equity: "Eq", "fixed-income": "FI", derivatives: "Der", alternatives: "Alt", "portfolio-management": "PM",
};
type BankQuestion = Question & { readonly chapter: string };
type ReviewSolution = Solution & { readonly keyRule?: string };

export interface AnalyticsDashboardProps {
  attempt: ExamAttempt;
  /** Required for a mock. Practice uses the frozen questionOrder on the attempt. */
  exam?: MockExam;
  questions: readonly BankQuestion[];
  solutions: readonly ReviewSolution[];
  title?: string;
}
type Outcome = "Correct" | "Incorrect" | "Skipped";
export const pct = (value: number | null) => value === null ? "—" : `${Number(value.toFixed(1))}%`;
export const ratio = (num: number, den: number) => den > 0 ? 100 * num / den : null;
export const seconds = (value: number | null) => value === null ? "—" : `${Number(value.toFixed(1))}s`;
export const duration = (s: number) => {
  const n = Math.round(s);
  return [Math.floor(n / 3600), Math.floor(n / 60) % 60, n % 60].map(v => String(v).padStart(2, "0")).join(":");
};
const oneDecimal = (n: number | null) => n === null ? null : Number(n.toFixed(1));
export const weight = (id: TopicId) => (WEIGHTS[id][0] + WEIGHTS[id][1]) / 2;
export const weightText = (id: TopicId) => WEIGHTS[id].join("–") + "%";

// All calculations use the assigned order, including unvisited questions.
// Percentile is the CDF of an illustrative logistic distribution, not cohort data.
export function buildAnalytics({ attempt, exam, questions, solutions }: AnalyticsDashboardProps) {
  let ids: readonly QuestionId[];
  let elapsed: number, allotted: number | null;
  let boundary = 0;
  if (attempt.kind === "mock") {
    const state = attempt.state;
    if (!exam || attempt.mockId !== exam.id || state.phase !== "completed")
      throw new Error("A matching completed mock is required.");
    ids = [...exam.sessions[0].questionIds, ...exam.sessions[1].questionIds];
    boundary = exam.sessions[0].questionIds.length;
    elapsed = [state.first, state.second].reduce((sum, receipt) =>
      sum + Math.max(0, Math.min(receipt.endedAtMs, receipt.deadlineMs) - receipt.startedAtMs), 0) / 1000;
    allotted = exam.sessions[0].durationSeconds + exam.sessions[1].durationSeconds;
  } else {
    const state = attempt.state;
    if (state.phase !== "completed") throw new Error("Finish the practice test before reviewing it.");
    ids = attempt.questionOrder;
    allotted = state.mode === "timed" ? (state.deadlineMs - attempt.startedAtMs) / 1000 : null;
    elapsed = Math.max(0, (state.endedAtMs - attempt.startedAtMs) / 1000);
  }
  if (!ids.length || new Set(ids).size !== ids.length) throw new Error("Invalid question order.");
  const bank = new Map(questions.map(q => [q.id, q] as const));
  const key = new Map(solutions.map(s => [s.questionId, s] as const));
  if (bank.size !== questions.length || key.size !== solutions.length)
    throw new Error("Duplicate question or answer key.");
  const rows = ids.map((id, index) => {
    const question = bank.get(id), solution = key.get(id);
    if (!question || !solution || !OPTION_IDS.includes(solution.correctOption))
      throw new Error(`Question or solution missing for ${id}.`);
    const response = attempt.responses[id];
    const selected = response?.selectedOption ?? null;
    const outcome: Outcome = selected === null ? "Skipped" : selected === solution.correctOption ? "Correct" : "Incorrect";
    const spent = (response?.timeSpentMs ?? 0) / 1000;
    const session = boundary === 0 ? null : index < boundary ? 1 : 2;
    return {
      id, number: index + 1, session, localNumber: session === 2 ? index + 1 - boundary : index + 1,
      question, solution, selected, outcome, spent, flagged: !!response?.flagged,
      visited: !!response?.visitCount || selected !== null || spent > 0,
      slow: spent > PACE, trap: outcome === "Incorrect" && spent > PACE,
    };
  });

  function summarize(items: typeof rows) {
    const correct = items.filter(q => q.outcome === "Correct").length;
    const incorrect = items.filter(q => q.outcome === "Incorrect").length;
    const answered = correct + incorrect;
    const total = items.length;
    const skipped = total - answered;
    const visited = items.filter(q => q.visited).length;
    const time = items.reduce((sum, r) => sum + r.spent, 0);
    const avg = visited ? time / visited : null;
    const accuracy = ratio(correct, answered);
    const score = 100 * correct / total;
    const traps = items.filter(q => q.trap);
    const excess = traps.reduce((sum, r) => sum + r.spent - PACE, 0);
    return {
      total, correct, incorrect, skipped, answered, visited, time, avg, score, accuracy,
      traps: traps.length, excess,
      insufficient: answered < 5,
      strong: answered >= 5 && accuracy !== null && accuracy > 75 && avg !== null && avg <= PACE && answered / total >= 0.8,
      priority: answered >= 5 && accuracy !== null && accuracy < 60,
      lowCoverage: answered / total < 0.8,
    };
  }
  const overall = summarize(rows);
  const flagged = rows.filter(r => r.flagged);
  const converted = flagged.filter(r => r.outcome === "Correct").length;
  const targetCount = Math.ceil(TARGET * rows.length / 100);
  const topics = (Object.keys(WEIGHTS) as TopicId[]).flatMap(topic => {
    const items = rows.filter(r => r.question.topicId === topic);
    if (!items.length) return [];
    const summary = summarize(items);
    const chapters = [...new Set(items.map(r => r.question.moduleId))].map(moduleId => {
      const group = items.filter(r => r.question.moduleId === moduleId);
      return { topic, moduleId, chapter: group[0]!.question.chapter, ...summarize(group) };
    });
    return [{
      topic, name: names[topic], short: short[topic], chapters, ...summary,
      percent: oneDecimal(summary.accuracy), mean: oneDecimal(summary.avg),
    }];
  });
  const chapters = topics.flatMap(t => t.chapters);
  const ranked = [...chapters].sort((a, b) => weight(b.topic) - weight(a.topic) ||
    a.score - b.score || b.traps - a.traps || a.chapter.localeCompare(b.chapter));
  const priorities = ranked.filter(c => c.priority);
  const strong = ranked.filter(c => c.strong);
  const remaining = ranked.filter(c => !c.strong && !c.priority);
  const band = overall.insufficient ? "Insufficient data" : overall.score >= TARGET ? "Pass" : overall.score >= 60 ? "Borderline" : "Needs Improvement";
  const percentile = Math.round(100 / (1 + Math.exp((65 - overall.score) / 7)));
  return {
    rows, overall, topics, chapters, priorities, strong, remaining, elapsed, allotted, band,
    targetCount, percentile, flagged: flagged.length, converted,
    conversion: ratio(converted, flagged.length),
  };
}

export type Report = ReturnType<typeof buildAnalytics>;
export type Row = Report["rows"][number];
export type Chapter = Report["chapters"][number];

export type Filter = "All" | "Incorrect" | "Flagged" | "Slowest" | "Time traps" | "Skipped";
export type Scope = { filter: Filter; topic?: TopicId; moduleId?: ModuleId };
export type OpenReview = (scope: Scope) => void;

export function areaAdvice(chapter: Chapter) {
  if (chapter.answered === 0) return `Start with ${chapter.skipped} unanswered items. Work through the solution after making a first attempt.`;
  if (chapter.insufficient) return "Answer at least " + (5 - chapter.answered) + " more in a larger set before judging mastery.";
  if (chapter.traps > 0) return `Redo the ${chapter.traps} time ${chapter.traps === 1 ? "trap" : "traps"} first. At 60s, check the approach. Flag and move on at 90s.`;
  if (chapter.priority) return `Redo ${chapter.incorrect} missed ${chapter.incorrect === 1 ? "item" : "items"} without notes. Explain each rejected choice before checking the key.`;
  if (chapter.lowCoverage) return `Finish the ${chapter.skipped} skipped ${chapter.skipped === 1 ? "question" : "questions"} before judging this chapter.`;
  if (chapter.avg !== null && chapter.avg > PACE) return `Cut about ${Math.ceil(chapter.avg - PACE)}s per item. Practise five questions in 7½ minutes.`;
  if (chapter.strong) return "Revisit this chapter in a week with a short mixed set.";
  return "Redo the missed questions and aim for four correct out of the next five.";
}

export const filters: Filter[] = ["All","Incorrect","Flagged","Slowest","Time traps","Skipped"];
export function filterReview(rows: Row[], scope: Scope) {
  const matches = rows.filter(row => {
    if (scope.topic && scope.topic !== row.question.topicId) return false;
    if (scope.moduleId && scope.moduleId !== row.question.moduleId) return false;
    switch (scope.filter) {
      case "All": return true;
      case "Incorrect": return row.outcome === "Incorrect";
      case "Flagged": return row.flagged;
      case "Slowest": return row.slow;
      case "Time traps": return row.trap;
      case "Skipped": return row.outcome === "Skipped";
    }
  });
  if (scope.filter === "Slowest" || scope.filter === "Time traps") matches.sort((a,b) => b.spent - a.spent || a.number - b.number);
  return matches;
}
