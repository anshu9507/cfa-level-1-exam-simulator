/**
 * CFA Level I simulator | content and attempt contracts, schema v1.
 * Framework independent. Safe to import from server or client code.
 * Validate unknown JSON before assigning these types. All IDs are stable
 * within a content version. Persist data only, never timers or Date objects.
 */

export const MOCK_IDS = [
  "mock-01", "mock-02", "mock-03", "mock-04", "mock-05",
  "mock-06", "mock-07", "mock-08", "mock-09", "mock-10",
] as const;

export const EXAM_RULES = {
  format: "level-i-2026",
  questionsPerSession: 90,
  sessionSeconds: 8100, // 135 minutes
  breakSeconds: 1800,   // 30 minutes maximum
  breakOptional: true,
  topics: {
    1: ["ethics", "quant", "economics", "fsa", "corporate-issuers"],
    2: [
      "equity", "fixed-income",
      "derivatives", "alternatives", "portfolio-management",
    ],
  },
} as const;

export type MockId = (typeof MOCK_IDS)[number];
export type SessionNumber = keyof typeof EXAM_RULES.topics;
export type SessionTopic<S extends SessionNumber> =
  (typeof EXAM_RULES.topics)[S][number];
export type TopicId = SessionTopic<SessionNumber>;

export const TOPIC_NAMES = {
  ethics: "Ethical and Professional Standards",
  quant: "Quantitative Methods",
  economics: "Economics",
  fsa: "Financial Statement Analysis",
  "corporate-issuers": "Corporate Issuers",
  equity: "Equity Investments",
  "fixed-income": "Fixed Income",
  derivatives: "Derivatives",
  alternatives: "Alternative Investments",
  "portfolio-management": "Portfolio Management",
} as const satisfies Record<TopicId, string>;

export type ModuleId<T extends TopicId = TopicId> = `lm:${T}:${string}`;
export type QuestionId<T extends TopicId = TopicId> = `q:${T}:${string}`;
export type PracticeTestId<T extends TopicId = TopicId> = `test:${T}:${string}`;
export type UserId = `user:${string}`; // e.g. user:local
export type AttemptId = `attempt:${string}`; // new ID for every retake
export type ContentVersion = string; // immutable release, e.g. "2027.1"
export type EpochMs = number;
export type DurationMs = number;
export type Seconds = number;
export type NonEmpty<T> = readonly [T, ...T[]];

// Content: curriculum -> topic -> learning module -> practice test

export type PracticeTiming =
  | { readonly mode: "untimed" }
  | { readonly mode: "timed"; readonly limitSeconds: Seconds };

export interface ChapterPracticeTest<T extends TopicId = TopicId> {
  readonly id: PracticeTestId<T>;
  readonly title: string;
  readonly timing: PracticeTiming;
  readonly questionIds: NonEmpty<QuestionId<T>>;
}

/** A learning module is one chapter. Array position defines display order. */
export interface LearningModule<T extends TopicId = TopicId> {
  readonly id: ModuleId<T>;
  readonly title: string;
  readonly tests: NonEmpty<ChapterPracticeTest<T>>;
}

export interface CurriculumTopic<T extends TopicId = TopicId> {
  readonly id: T;
  /** Allows the display name to change with the curriculum year. */
  readonly title: string;
  readonly modules: NonEmpty<LearningModule<T>>;
}

export interface Curriculum {
  readonly year: number;
  readonly topics: { readonly [T in TopicId]: CurriculumTopic<T> };
}

// Question bank and solutions

export const OPTION_IDS = ["A", "B", "C"] as const;
export type OptionId = (typeof OPTION_IDS)[number];
export type Choices = Readonly<Record<OptionId, string>>;

export interface Exhibit {
  readonly caption: string;
  readonly columns: NonEmpty<string>;
  readonly rows: NonEmpty<NonEmpty<string | number>>;
}

/** Distribute over T so a quant question cannot reference an ethics module. */
export type Question<T extends TopicId = TopicId> = {
  [K in T]: {
    readonly id: QuestionId<K>;
    readonly topicId: K;
    readonly moduleId: ModuleId<K>;
    readonly stem: string;
    readonly exhibits?: readonly Exhibit[];
    readonly options: Choices;
    readonly difficulty?: "easy" | "medium" | "hard";
  };
}[T];

/** Keep solutions out of the runner's props and persisted attempt record. */
export interface Solution {
  readonly questionId: QuestionId;
  readonly correctOption: OptionId;
  readonly explanation: string;
  readonly steps?: NonEmpty<string>;
  readonly optionExplanations?: Readonly<Partial<Choices>>;
}

// Mock definitions: exactly ten slots, two ordered sessions each

/** Use 'as const satisfies' for literals. Check length at JSON boundaries. */
export type SessionQuestions<S extends SessionNumber> =
  readonly QuestionId<SessionTopic<S>>[] & {
    readonly length: typeof EXAM_RULES.questionsPerSession;
  };

export interface MockSession<S extends SessionNumber> {
  readonly session: S;
  readonly durationSeconds: typeof EXAM_RULES.sessionSeconds;
  readonly questionIds: SessionQuestions<S>;
}

export interface BreakPolicy {
  readonly optional: typeof EXAM_RULES.breakOptional;
  readonly durationSeconds: typeof EXAM_RULES.breakSeconds;
}

export interface MockExam<M extends MockId = MockId> {
  readonly id: M;
  readonly title: string;
  readonly format: typeof EXAM_RULES.format;
  readonly sessions: readonly [MockSession<1>, MockSession<2>];
  readonly break: BreakPolicy;
}

export type MockSeries = { readonly [M in MockId]: MockExam<M> };

/** Logical release. Files can be split and lazy-loaded by topic or mock. */
export interface ContentRelease {
  readonly version: ContentVersion;
  readonly curriculum: Curriculum;
  readonly mocks: MockSeries;
  readonly questions: readonly Question[];
  readonly solutions: readonly Solution[];
}

// Per-question interaction and timing

/** Selecting an eliminated option must clear its strikethrough atomically. */
export type AnswerState = {
  [K in OptionId]: {
    readonly selectedOption: K;
    readonly eliminatedOptions: readonly Exclude<OptionId, K>[];
  };
}[OptionId] | {
  readonly selectedOption: null;
  readonly eliminatedOptions: readonly OptionId[];
};

export type QuestionResponse = AnswerState & {
  readonly flagged: boolean;
  /** Total over closed focus intervals, including revisits. Never round per visit. */
  readonly timeSpentMs: DurationMs;
  readonly visitCount: number;
  readonly lastChangedAtMs: EpochMs | null;
};

/** Missing key = unvisited. Create an entry on first display, even if unanswered. */
export type ResponseMap = Readonly<Partial<Record<QuestionId, QuestionResponse>>>;

/** A single open interval prevents charging two questions simultaneously. */
export type RunnerView<T extends TopicId = TopicId> =
  | {
      readonly screen: "question";
      readonly questionId: QuestionId<T>;
      /** Null while hidden or unfocused. Reset after each timing checkpoint. */
      readonly focusedSinceMs: EpochMs | null;
    }
  | { readonly screen: "review"; readonly returnTo: QuestionId<T> };

export interface TimedWindow {
  readonly startedAtMs: EpochMs;
  /** Absolute deadline survives reloads and throttled background timers. */
  readonly deadlineMs: EpochMs;
}

export type FinishReason = "submitted" | "time-expired";

export interface SessionReceipt<S extends SessionNumber> extends TimedWindow {
  readonly session: S;
  readonly endedAtMs: EpochMs;
  readonly reason: FinishReason;
}

export type BreakReceipt =
  | { readonly outcome: "skipped"; readonly atMs: EpochMs }
  | (TimedWindow & {
      readonly outcome: "ended-early" | "time-expired";
      readonly endedAtMs: EpochMs;
    });

// Attempt lifecycle

export interface AttemptBase {
  readonly id: AttemptId;
  readonly userId: UserId;
  /** Resolve the original questions and order against this immutable release. */
  readonly contentVersion: ContentVersion;
  readonly startedAtMs: EpochMs;
  readonly updatedAtMs: EpochMs;
  readonly responses: ResponseMap;
}

export type RunningSession<S extends SessionNumber> = TimedWindow & {
  readonly phase: "session";
  readonly session: S;
  readonly view: RunnerView<SessionTopic<S>>;
};

export type AfterSessionOne = {
  readonly first: SessionReceipt<1>;
};

export type AfterBreak = AfterSessionOne & {
  readonly breakReceipt: BreakReceipt;
};

/** Enter the break screen on submission or timeout. Skip starts session 2. */
export type LiveMockState =
  | RunningSession<1>
  | (AfterSessionOne & TimedWindow & { readonly phase: "break" })
  | (AfterBreak & RunningSession<2>);

export type CompletedMockState = AfterBreak & {
  readonly phase: "completed";
  readonly second: SessionReceipt<2>;
};

/** Close any open focus interval before abandoning. No resume after abandonment. */
export interface AbandonedState<Live> {
  readonly phase: "abandoned";
  readonly abandonedAtMs: EpochMs;
  readonly lastState: Live;
}

export type MockAttempt = AttemptBase & {
  readonly kind: "mock";
  readonly mockId: MockId;
  readonly state: LiveMockState | CompletedMockState | AbandonedState<LiveMockState>;
};

export type PracticeClock =
  | { readonly mode: "untimed"; readonly deadlineMs: null }
  | { readonly mode: "timed"; readonly deadlineMs: EpochMs };

export type LivePracticeState<T extends TopicId = TopicId> = PracticeClock & {
  readonly phase: "practice";
  readonly view: RunnerView<T>;
};

export type CompletedPracticeState = {
  readonly phase: "completed";
  readonly endedAtMs: EpochMs;
} & (
  | { readonly mode: "untimed"; readonly deadlineMs: null; readonly reason: "submitted" }
  | { readonly mode: "timed"; readonly deadlineMs: EpochMs; readonly reason: FinishReason }
);

export type PracticeAttempt<T extends TopicId = TopicId> = {
  [K in T]: AttemptBase & {
    readonly kind: "practice";
    readonly topicId: K;
    readonly moduleId: ModuleId<K>;
    readonly testId: PracticeTestId<K>;
    /** Freeze the served order, including any randomized selection. */
    readonly questionOrder: NonEmpty<QuestionId<K>>;
    readonly state:
      | LivePracticeState<K>
      | CompletedPracticeState
      | AbandonedState<LivePracticeState<K>>;
  };
}[T];

export type ExamAttempt = MockAttempt | PracticeAttempt;

// Local persistence: one JSON document per attempt

export const STORAGE_VERSION = 1 as const;
export type AttemptStorageKey = `cfa:l1:v${typeof STORAGE_VERSION}:${UserId}:${AttemptId}`;

export interface StoredAttempt {
  readonly schemaVersion: typeof STORAGE_VERSION;
  /** Increment on save. Compare with the prior value before overwriting. */
  readonly revision: number;
  readonly attempt: ExamAttempt;
}

/** Implement in a client-side adapter. A future server adapter can reuse this API. */
export interface AttemptRepository {
  list(userId: UserId): Promise<readonly ExamAttempt[]>;
  load(userId: UserId, id: AttemptId): Promise<StoredAttempt | null>;
  /** Null creates a new attempt. Reject stale revisions or unavailable storage. */
  save(attempt: ExamAttempt, expectedRevision: number | null): Promise<StoredAttempt>;
}

// Derived review and chart data. Do not maintain duplicate counters.

export interface QuestionResult {
  readonly questionId: QuestionId;
  readonly selectedOption: OptionId | null;
  readonly correctOption: OptionId;
  readonly outcome: "correct" | "incorrect" | "unanswered";
  readonly flagged: boolean;
  /** timeSpentMs / 1000 after closing the last interval. Round only in the UI. */
  readonly timeSpentSeconds: Seconds;
}

export interface ScoreSummary {
  readonly correct: number;
  readonly incorrect: number;
  readonly unanswered: number;
  readonly total: number;
  readonly scorePercent: number; // 100 * correct / total
  readonly timeSpentSeconds: Seconds;
}

export interface AttemptReport {
  readonly attemptId: AttemptId;
  readonly overall: ScoreSummary;
  readonly byTopic: readonly (ScoreSummary & { readonly topicId: TopicId })[];
  readonly byModule: readonly (ScoreSummary & { readonly moduleId: ModuleId })[];
  readonly questions: readonly QuestionResult[];
}
