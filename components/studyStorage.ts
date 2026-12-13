import { generateMockForm, modules, practiceBank, releaseVersion, type Progress } from "../data/mockQuestions";
import { MOCK_IDS, type QuestionResponse } from "../types/exam";

export type SetItems = ReturnType<typeof practiceBank>;
export const progressKey = "exam-lab:chapter:v1";
export const practicePrefix = "exam-lab:set:" + releaseVersion + ":";
export const bookmarkKey = "exam-lab:bookmarks:v1";
export interface RecordData {
  startedAt: number;
  title: string;
  ids: string[];
  index: number;
  timed: boolean;
  notes: string;
  responses: Record<string, QuestionResponse>;
  endedAt?: number;
  correct?: number;
  updatedAt: number;
  guided?: boolean;
  revealed?: string[];
}

export function load<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback; }
  catch { return fallback; }
}

export function records(): RecordData[] {
  try {
    return Object.keys(localStorage).filter(k => k.startsWith(practicePrefix))
      .map(key => load<RecordData | null>(key, null))
      .filter((r): r is RecordData => !!r && typeof r.title === "string" &&
        Array.isArray(r.ids) && r.ids.length > 0 && !!r.responses && Number.isFinite(r.startedAt) &&
        r.index >= 0 && r.index < r.ids.length && r.ids.every(id => typeof id === "string" &&
          r.responses[id] && Array.isArray(r.responses[id].eliminatedOptions)))
      .sort((a,b) => b.updatedAt - a.updatedAt);
  } catch { return []; }
}

export function resolveItems(ids: string[]) {
  const wanted = new Set(ids);
  const found = new Map<string,SetItems[number]>();
  for (const m of modules) for (const item of practiceBank(m)) {
    if (wanted.has(item.question.id)) found.set(item.question.id, item);
  }
  if (found.size < wanted.size) {
    for (const mock of MOCK_IDS) {
      if (!ids.some(id => id.includes(":exam-" + Number(mock.slice(-2)) + "-"))) continue;
      const form = generateMockForm(mock);
      form.questions.forEach((question,i) => {
        if (wanted.has(question.id)) found.set(question.id, {question, solution: form.solutions[i]});
      });
    }
  }
  if (found.size !== ids.length) throw new Error("Cannot restore these questions in this version.");
  return ids.map(id => found.get(id)!);
}

export function saveSet(record: RecordData, items: SetItems) {
  const key = practicePrefix + record.startedAt;
  const existing = load<RecordData | null>(key, null);
  if (existing?.endedAt) return;
  if (record.endedAt) {
    record.correct = items.filter(i => record.responses[i.question.id].selectedOption === i.solution.correctOption).length;
    const progress = load<Progress>(progressKey, {});
    for (const {question,solution} of items) {
      const selected = record.responses[question.id].selectedOption;
      if (selected && !question.id.includes(":exam-")) {
        progress[question.id] = { correct: selected === solution.correctOption,
          attempts: (progress[question.id]?.attempts ?? 0) + 1 };
      }
    }
    localStorage.setItem(progressKey, JSON.stringify(progress));
  }
  localStorage.setItem(key, JSON.stringify(record));
}

export function bookmarks(): string[] {
  const list = load<unknown>(bookmarkKey, []);
  return Array.isArray(list) ? list.filter(id => typeof id === "string") : [];
}
