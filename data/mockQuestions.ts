import { numericalCase, ethicsCase } from "./numericalCases.ts";
import { studyNotes } from "./concepts.ts";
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


// Link each worked case to its companion module in studyNotes.
const caseModules = [
  91, 93, 2, 1, 18, 19, 37, 32, 25, 23, 46, 40, 57, 55, 67, 69,
  77, 79, 83, 84, 93, 4, 13, 29, 24, 42, 52, 74, 79, 84,
];

function readModules() {
  let topic: TopicId;
  return studyNotes.trim().split(/\r?\n\r?\n/).map((block, index) => {
    const lines = block.split(/\r?\n/);
    if (lines[0].startsWith("#")) topic = lines.shift()!.slice(1) as TopicId;
    const chapter = lines.shift()!;
    const facts = lines.map(line => {
      const [term, clue] = line.split("|");
      if (!term || !clue) throw new Error("Incomplete concept in " + chapter);
      return { term, clue };
    });
    if (facts.length !== 8 || !TOPIC_NAMES[topic]) throw new Error("Invalid module " + chapter);
    const number = index + 1;
    const moduleId: ModuleId = `lm:${topic}:module-${number}`;
    return { number, topic, moduleId, chapter, facts };
  });
}

export const modules = readModules();
type Module = typeof modules[number];

function conceptItem(module: Module, slot: number): Item {
  const { facts, topic, chapter, moduleId, number } = module;
  const id: QuestionId = `q:${topic}:module-${number}:drill-${slot}`;
  const seed = 137 * number + slot;
  const index = slot % facts.length;
  const first = facts[index];
  const pair = slot >= 16;
  const reverse = slot >= 8 && !pair;
  const second = facts[(index + (slot < 24 ? 1 : 3)) % facts.length];
  const others = shuffled(facts.filter(f => f !== first && (!pair || f !== second)), seed);
  const explain = (f: typeof first) => f.term + " — " + f.clue + ".";
  const steps: NonEmpty<string> = pair
    ? [explain(first), explain(second)]
    : [explain(first), "Rule out “" + others[0].term + "” because it refers to " + others[0].clue + "."];
  const stem = pair
    ? `Match these observations in order. (1) ${first.clue}. (2) ${second.clue}. Which pair fits both?`
    : reverse ? `For the topic “${chapter}”, which description best matches “${first.term}”?`
    : `Which concept best describes ${first.clue}?`;
  const choices = pair ? [
    [first.term + " / " + second.term, steps.join(" ")],
    [others[0].term + " / " + others[1].term, explain(others[0]) + " " + explain(others[1])],
    [others[2].term + " / " + others[3].term, explain(others[2]) + " " + explain(others[3])],
  ] : [first, ...others.slice(0, 2)].map(f => [reverse ? f.clue : f.term, explain(f)]);
  const [a, b, c] = shuffled(choices, seed * 31);
  const question = {
    id, sourceId: id, variant: 0, topicId: topic, moduleId, chapter, stem,
    difficulty: pair ? "hard" : reverse ? "medium" : "easy",
    options: { A: a[0], B: b[0], C: c[0] },
  } as TaggedQuestion;
  return { question, solution: {
    questionId: id, correctOption: a === choices[0] ? "A" : b === choices[0] ? "B" : "C",
    keyRule: chapter, steps, explanation: steps.join(" "),
    optionExplanations: { A: a[1], B: b[1], C: c[1] },
  }};
}

function workedCase(index: number, variant: number): Item {
  const item = buildItem(index, variant);
  const { moduleId, chapter, topic } = modules[caseModules[index] - 1];
  if (topic !== item.question.topicId) throw new Error("Case topic mismatch");
  return { ...item, question: { ...item.question, chapter, moduleId } as TaggedQuestion };
}

export function practiceBank(module: Module) {
  const drills = Array.from({ length: 32 }, (_, slot) => conceptItem(module, slot));
  const cases = caseModules.flatMap((number, index) => number === module.number
    ? Array.from({ length: 8 }, (_, variant) => workedCase(index, variant)) : []);
  return [...drills, ...cases];
}

export type Progress = Record<string, { correct: boolean; attempts: number }>;

export function pickSet(bank: Item[], progress: Progress, size: number, seed: number) {
  // Shuffle ties before sorting so unseen items come first and repeats rotate fairly.
  return shuffled(bank, seed)
    .sort((a, b) => (progress[a.question.id]?.attempts ?? 0) - (progress[b.question.id]?.attempts ?? 0))
    .slice(0, size);
}

const topics: readonly TopicId[] = [...EXAM_RULES.topics[1], ...EXAM_RULES.topics[2]];

/** Build chapters by module ID. Append further questions to an existing module
 * by passing a larger question bank. Empty topics are rejected by design. */
export function generateChapterTests(bank: readonly (Question & { readonly chapter?: string })[] = modules.flatMap(m => practiceBank(m).map(item => item.question))): Curriculum {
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

/** 2026 allocation. Each session totals 90 and each topic lies inside its range. */
export const MOCK_COUNTS = {
  ethics: 30, quant: 13, economics: 12, fsa: 22, "corporate-issuers": 13,
  equity: 22, "fixed-income": 22, derivatives: 11, alternatives: 17, "portfolio-management": 18,
} as const satisfies Record<TopicId, number>;

// Mock forms have their own case data and combinations, separate from chapter drills.
function assessment(topic: TopicId, form: number, position: number, chapters: Module[]): Item {
  const id: QuestionId = `q:${topic}:exam-${form + 1}-${position + 1}`;
  const seed = 5107 * (form + 1) + 257 * position + chapters[0].number;
  let module: Module;
  let stem: string;
  let difficulty: TaggedQuestion["difficulty"];
  let choices: (readonly [string, string])[];
  let reasons: string[];
  if (topic === "ethics") {
    const decision = ethicsCase(form, position);
    module = modules[decision.number - 1];
    stem = decision.stem;
    difficulty = "medium";
    choices = decision.choices;
    reasons = decision.reasons;
  } else if (position < 4) {
    const [number, prompt, method, answer, wrong, why, other, reason] = numericalCase(topic, position, form);
    module = modules[number - 1];
    stem = prompt + " Choose the closest value.";
    difficulty = "hard";
    const show = (x: number) => x.toFixed(3);
    choices = [[show(answer), method], [show(wrong), why], [show(other), reason]];
    reasons = [method, "Using the stated inputs gives " + show(answer) + " after rounding."];
  } else {
    const serial = form * (MOCK_COUNTS[topic] - 4) + position - 4;
    module = chapters[serial % chapters.length];
    const round = Math.floor(serial / chapters.length);
    const { facts, chapter } = module;
    const offset = round % 8;
    const stride = 1 + Math.floor(round / 8);
    const a = facts[offset], b = facts[(offset + stride) % 8];
    const remaining = shuffled(facts.filter(f => f !== a && f !== b), seed);
    const [c, d, e, f] = remaining;
    const explain = (x: typeof a) => x.term + " describes " + x.clue + ".";
    if (position % 3 === 0) {
      // Correct the mislabel, without offering the erroneous label as an answer.
      stem = `A trainee studying ${chapter.toLowerCase()} labels “${a.clue}” as “${b.term}”. Which replacement is most accurate?`;
      difficulty = "easy";
      choices = [a, c, d].map(x => [x.term, explain(x)]);
      reasons = [explain(b), explain(a)];
    } else {
      stem = `Review two entries in an analyst’s notes on ${chapter.toLowerCase()}. I — ${a.term}. II — ${b.term}. Which descriptions apply respectively?`;
      difficulty = "medium";
      choices = [[a, b], [c, d], [e, f]].map(([x,y]) => [x.clue + " / " + y.clue, explain(x) + " " + explain(y)]);
      reasons = [explain(a), explain(b)];
    }
  }
  if (module.topic !== topic || new Set(choices.map(x => x[0])).size !== 3)
    throw new Error("Invalid assessment item " + id);
  const [a,b,c] = shuffled(choices, seed * 37);
  const question = {
    id, sourceId: id, variant: form, chapter: module.chapter, topicId: topic,
    moduleId: module.moduleId, difficulty, stem, options: { A: a[0], B: b[0], C: c[0] },
  } as TaggedQuestion;
  return { question, solution: {
    questionId: id, keyRule: module.chapter, correctOption: a === choices[0] ? "A" : b === choices[0] ? "B" : "C",
    steps: nonEmpty(reasons), explanation: reasons.join(" "),
    optionExplanations: { A: a[1], B: b[1], C: c[1] },
  }};
}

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
    const chapters = modules.filter(m => m.topic === topic);
    for (let j = 0; j < MOCK_COUNTS[topic]; j++) {
      const item = assessment(topic, mockIndex, j, chapters);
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

export const releaseVersion = "2026.practice.4";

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

/** Forms share concepts but never reuse a response ID across the series. */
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
