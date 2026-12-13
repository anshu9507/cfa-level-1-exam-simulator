import { EXAM_RULES, MOCK_IDS, TOPIC_NAMES } from "../types/exam.ts";
import type {
  Choices, ContentRelease, Curriculum, CurriculumTopic, LearningModule,
  MockExam, MockId, MockSeries, MockSession, ModuleId, NonEmpty, OptionId,
  PracticeTiming, Question, QuestionId, SessionNumber, SessionQuestions,
  SessionTopic, Solution, TopicId,
} from "../types/exam.ts";

import { templates as core } from "./topics/index.ts";

import { extension } from "./additionalQuestions.ts";

const templates = [...core, ...extension];

export type TaggedQuestion = Question & {
  readonly chapter: string;
  readonly sourceId: QuestionId;
  readonly variant: number;
};

export interface WorkedSolution extends Solution {
  /** A decision rule replaces the formula for qualitative items. */
  readonly keyRule: string;
  readonly steps: NonEmpty<string>;
  readonly optionExplanations: Choices;
}

export interface MockRelease extends ContentRelease {
  readonly questions: readonly TaggedQuestion[];
  readonly solutions: readonly WorkedSolution[];
}

type Item = { question: TaggedQuestion; solution: WorkedSolution };

function nonEmpty<T>(items: readonly T[]): NonEmpty<T> {
  const [first, ...rest] = items;
  if (first === undefined) throw new Error("An empty question or chapter list is invalid.");
  return [first, ...rest];
}

// Stable shuffles keep review, grading and reloads aligned without localStorage.
function shuffled<T>(source: readonly T[], seed: number): T[] {
  const out = [...source];
  let x = seed >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    x = (x + 0x6d2b79f5) >>> 0;
    let t = Math.imul(x ^ (x >>> 15), 1 | x);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    const j = ((t ^ (t >>> 14)) >>> 0) % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export function buildItem(index: number, variant: number): Item {
  const template = templates[index];
  if (!template || !Number.isInteger(variant) || variant < 0) {
    throw new RangeError("Unknown template or invalid variant number.");
  }
  const { topic, slug, chapter, difficulty } = template;
  const item = template.create(variant);
  const sourceId: QuestionId = `q:${topic}:${slug}`;
  const id: QuestionId = variant === 0 ? sourceId : `q:${topic}:${slug}:v${variant}`;
  const moduleId: ModuleId = `lm:${topic}:${slug}`;
  const answers = shuffled([item.correct, ...item.wrong], 8084 * (index + 1) + variant * 101);
  const [first, second, third] = answers;
  if (!first || !second || !third || new Set(answers.map(([text]) => text)).size !== 3) {
    throw new Error(`Duplicate or missing choice in ${id}`);
  }
  const correctOption: OptionId = first === item.correct ? "A" : second === item.correct ? "B" : "C";
  // The three correlated IDs above are constructed from the same topic.
  const question = {
    id, sourceId, variant, topicId: topic, moduleId, chapter, difficulty,
    stem: item.stem, ...(item.exhibit ? { exhibits: [item.exhibit] } : {}),
    options: { A: first[0], B: second[0], C: third[0] },
  } as TaggedQuestion;
  const solution: WorkedSolution = {
    questionId: id, correctOption, keyRule: item.keyRule, steps: item.steps,
    explanation: [item.keyRule, ...item.steps.map((step, i) => `${i + 1}. ${step}`), item.correct[1]].join("\n"),
    optionExplanations: { A: first[1], B: second[1], C: third[1] },
  };
  return { question, solution };
}

const originals = templates.map((_, i) => buildItem(i, 0));
export const mockQuestions: readonly TaggedQuestion[] = originals.map(item => item.question);
export const mockSolutions: readonly WorkedSolution[] = originals.map(item => item.solution);

const topics: readonly TopicId[] = [...EXAM_RULES.topics[1], ...EXAM_RULES.topics[2]];

/** Build chapters by module ID. Append further questions to an existing module
 * by passing a larger question bank. Empty topics are rejected by design. */
export function generateChapterTests(bank: readonly (Question & { readonly chapter?: string })[] = mockQuestions): Curriculum {
  const seen = new Set<QuestionId>();
  const entries = topics.map(topic => {
    const groups = new Map<ModuleId, { title: string; ids: QuestionId[] }>();
    for (const q of bank) {
      if (q.topicId !== topic) continue;
      if (seen.has(q.id) || !q.moduleId.startsWith(`lm:${topic}:`) || !q.id.startsWith(`q:${topic}:`)) {
        throw new Error(`Duplicate or mismatched chapter item ${q.id}`);
      }
      seen.add(q.id);
      const title = q.chapter ?? mockQuestions.find(item => item.moduleId === q.moduleId)?.chapter;
      if (!title?.trim()) throw new Error(`Missing chapter name for ${q.moduleId}`);
      const group = groups.get(q.moduleId) ?? { title, ids: [] as QuestionId[] };
      if (group.title !== title) throw new Error(`Conflicting titles for ${q.moduleId}`);
      group.ids.push(q.id);
      groups.set(q.moduleId, group);
    }
    const modules = Array.from(groups, ([id, group]): LearningModule => {
      const questionIds = nonEmpty(group.ids);
      const slug = id.slice(`lm:${topic}:`.length);
      const limitSeconds = questionIds.length * EXAM_RULES.sessionSeconds / EXAM_RULES.questionsPerSession;
      const timed: PracticeTiming = { mode: "timed", limitSeconds };
      return {
        id, title: group.title,
        tests: [
          { id: `test:${topic}:${slug}:practice`, title: `${group.title} • Practice`, timing: { mode: "untimed" }, questionIds },
          { id: `test:${topic}:${slug}:timed`, title: `${group.title} • Timed`, timing: timed, questionIds },
        ],
      };
    });
    const row: CurriculumTopic = { id: topic, title: TOPIC_NAMES[topic], modules: nonEmpty(modules) };
    return [topic, row] as const;
  });
  if (seen.size !== bank.length) throw new Error("Unknown topic in question bank.");
  // Every topic was built once, with only its own modules and question IDs.
  return { year: 2026, topics: Object.fromEntries(entries) as Curriculum["topics"] };
}

/** Simulator allocations for the custom four-topic / six-topic split. */
export const MOCK_COUNTS = {
  ethics: 28, quant: 20, economics: 16, fsa: 26,
  "corporate-issuers": 14, equity: 20, "fixed-income": 20,
  derivatives: 10, alternatives: 12, "portfolio-management": 14,
} as const satisfies Record<TopicId, number>;

function hasSessionLength<S extends SessionNumber>(
  ids: readonly QuestionId<SessionTopic<S>>[],
): ids is SessionQuestions<S> {
  return ids.length === EXAM_RULES.questionsPerSession && new Set(ids).size === ids.length;
}

function makeSession<S extends SessionNumber>(
  session: S, mockIndex: number, items: Item[],
): MockSession<S> {
  const ids: QuestionId<SessionTopic<S>>[] = [];
  for (const topic of EXAM_RULES.topics[session]) {
    const indices = templates.flatMap((t, i) => t.topic === topic ? [i] : []);
    const count = MOCK_COUNTS[topic];
    if (!indices.length || count < indices.length) throw new Error(`Invalid allocation for ${topic}`);
    for (let j = 0; j < count; j++) {
      const index = indices[j % indices.length]!;
      const variant = mockIndex * Math.ceil(count / indices.length) + Math.floor(j / indices.length);
      const item = variant === 0 ? originals[index]! : buildItem(index, variant);
      if (item.question.topicId !== topic) throw new Error("Session topic mismatch.");
      items.push(item);
      ids.push(item.question.id as QuestionId<SessionTopic<S>>);
    }
  }
  const order = shuffled(ids, 1009 * (mockIndex + 1) + session);
  if (!hasSessionLength<S>(order)) {
    throw new Error(`Session ${session} requires 90 unique IDs.`);
  }
  return {
    session, durationSeconds: EXAM_RULES.sessionSeconds,
    questionIds: order,
  };
}

export const releaseVersion = "2026.practice.2";

function assembleMock<M extends MockId>(id: M, items: Item[]): MockExam<M> {
  const index = MOCK_IDS.indexOf(id);
  if (index < 0) throw new Error("Unknown mock ID.");
  return {
    id, title: `Level I • Practice Mock ${id.slice(-2)}`, format: EXAM_RULES.format,
    sessions: [makeSession(1, index, items), makeSession(2, index, items)],
    break: { optional: EXAM_RULES.breakOptional, durationSeconds: EXAM_RULES.breakSeconds },
  };
}

/** Generate just the selected form for the browser, preserving the full series order. */
export function generateMockForm(id: MockId) {
  const items: Item[] = [];
  const exam = assembleMock(id, items);
  return {
    exam, version: releaseVersion,
    questions: items.map(item => item.question),
    solutions: items.map(item => item.solution),
  };
}

/**
 * Generate on demand. Variant zero is the original in both practice and mock 01.
 * Every other slot gets its own response ID and a recalculated answer key.
 * The forms repeat 30 underlying concepts. Use them for practice and UI testing.
 * Bump the release version whenever content, ordering or generation changes.
 */
export function generateMockExams(): MockRelease {
  const items: Item[] = [];
  const entries = MOCK_IDS.map(id => [id, assembleMock(id, items)] as const);
  if (new Set(items.map(x => x.question.id)).size !== items.length) {
    throw new Error("Question IDs must be unique across mock forms.");
  }
  return {
    version: releaseVersion, curriculum: generateChapterTests(),
    mocks: Object.fromEntries(entries) as MockSeries,
    questions: items.map(item => item.question),
    solutions: items.map(item => item.solution),
  };
}
