import { OPTION_IDS, STORAGE_VERSION } from "../types/exam.ts";
import type {
  AttemptId, BreakReceipt, MockAttempt, MockExam, OptionId,
  QuestionId, QuestionResponse, RunningSession, SessionNumber, SessionReceipt,
  StoredAttempt, UserId,
} from "../types/exam.ts";

export interface AttemptConfig {
  exam: MockExam;
  /** Keep stable across reloads. Use a new ID for a retake. */
  attemptId: AttemptId;
  contentVersion: string;
  userId?: UserId;
}

export type Snapshot = Omit<StoredAttempt, "attempt"> & {
  attempt: MockAttempt;
  scratch: string;
  switches: number;
  alerted: number[];
  notices: string[];
  order: QuestionId[];
};
export type Action =
  | { type: "visit"; id: QuestionId }
  | { type: "choose"; option: OptionId | null }
  | { type: "strike"; option: OptionId }
  | { type: "notes"; text: string }
  | { type: "flag" | "submit" | "resume" | "hidden" | "dismiss" };
export type State = MockAttempt["state"];
export const EMPTY: QuestionResponse = {
  selectedOption: null, eliminatedOptions: [], flagged: false,
  timeSpentMs: 0, visitCount: 0, lastChangedAtMs: null,
};
export const phaseKey = (state: State) =>
  state.phase === "session" ? `session-${state.session}` : state.phase;
export const currentId = (s: State) => s.phase === "session"
  ? (s.view.screen === "question" ? s.view.questionId : s.view.returnTo) : null;

export function startSession<S extends SessionNumber>(exam: MockExam, session: S, now: number): RunningSession<S> {
  const spec = exam.sessions[session - 1]!;
  return {
    phase: "session", session, startedAtMs: now, deadlineMs: now + spec.durationSeconds * 1000,
    view: { screen: "question", questionId: spec.questionIds[0]!, focusedSinceMs: null },
  } as RunningSession<S>;
}

export function createSnapshot(props: AttemptConfig, order: QuestionId[], now: number): Snapshot {
  const { exam, userId = "user:local", attemptId, contentVersion } = props;
  return {
    schemaVersion: STORAGE_VERSION, revision: 0, scratch: "", switches: 0, order,
    alerted: [], notices: [],
    attempt: {
      kind: "mock", id: attemptId, mockId: exam.id, userId, contentVersion,
      startedAtMs: now, updatedAtMs: now, responses: {}, state: startSession(exam, 1, now),
    },
  };
}

export function restore(raw: string, expected: Snapshot, exam: MockExam): Snapshot {
  const saved: Snapshot = JSON.parse(raw);
  const attempt = saved.attempt;
  const original = expected.attempt;
  if (saved.schemaVersion !== STORAGE_VERSION || attempt.kind !== "mock" || attempt.id !== original.id ||
      attempt.userId !== original.userId || attempt.contentVersion !== original.contentVersion || attempt.mockId !== original.mockId ||
      JSON.stringify(saved.order) !== JSON.stringify(expected.order) ||
      !Number.isSafeInteger(saved.revision) || saved.revision < 0 ||
      !Number.isSafeInteger(saved.switches) || saved.switches < 0 ||
      typeof saved.scratch !== "string" || saved.scratch.length > 20_000 ||
      !Array.isArray(saved.alerted) || !saved.alerted.every(minutes => minutes === 30 || minutes === 5) ||
      !Array.isArray(saved.notices) || !saved.notices.every(message => typeof message === "string") ||
      !Number.isFinite(attempt.startedAtMs) || !Number.isFinite(attempt.updatedAtMs) ||
      attempt.updatedAtMs < attempt.startedAtMs) {
    throw new Error("The saved attempt belongs to a different exam or content version.");
  }
  const state = attempt.state;
  if (!["session", "break", "completed"].includes(state.phase) ||
      (state.phase === "session" && (state.view.screen !== "question" ||
        !exam.sessions[state.session - 1]!.questionIds.some(id => id === currentId(state)))) ||
      ((state.phase === "break" || state.phase === "session") &&
        (!Number.isFinite(state.startedAtMs) || !Number.isFinite(state.deadlineMs) || state.deadlineMs <= state.startedAtMs))) {
    throw new Error("Invalid saved session.");
  }
  for (const [id, r] of Object.entries(attempt.responses)) {
    if (!r || !expected.order.some(q => q === id) || !Number.isFinite(r.timeSpentMs) || r.timeSpentMs < 0 ||
        !Array.isArray(r.eliminatedOptions) || typeof r.flagged !== "boolean" ||
        !r.eliminatedOptions.every((option: OptionId) => OPTION_IDS.includes(option)) ||
        new Set<OptionId>(r.eliminatedOptions).size !== r.eliminatedOptions.length ||
        (r.selectedOption !== null && new Set<OptionId>(r.eliminatedOptions).has(r.selectedOption)) ||
        !Number.isInteger(r.visitCount) || r.visitCount < 0 ||
        (r.selectedOption !== null && !OPTION_IDS.includes(r.selectedOption))) {
      throw new Error("Invalid saved response.");
    }
  }
  return saved;
}

export function updateResponse(
  response: QuestionResponse,
  action: Action | undefined,
  now: number,
): QuestionResponse {
  if (action?.type === "flag") response = { ...response, flagged: !response.flagged, lastChangedAtMs: now };
  if (action?.type === "choose" || action?.type === "strike") {
    const eliminated = new Set<OptionId>(response.eliminatedOptions);
    let selected = response.selectedOption;
    if (action.type === "choose") {
      selected = action.option;
      if (selected) eliminated.delete(selected);
    } else {
      const opt = action.option;
      if (eliminated.has(opt)) eliminated.delete(opt);
      else eliminated.add(opt);
      if (selected === opt) selected = null;
    }
    // The selected option is always removed from the elimination set above.
    response = { ...response, selectedOption: selected, eliminatedOptions: [...eliminated], lastChangedAtMs: now } as QuestionResponse;
  }
  return response;
}

// Advance the clock before accepting any input, including a click at the deadline.
// A delayed browser wake-up can cross both sessions and the entire break.
export function advance(
  snapshot: Snapshot,
  exam: MockExam,
  timestamp: number,
  focused: boolean,
  action?: Action,
  restoring = false,
): Snapshot {
  const attempt = snapshot.attempt;
  if (attempt.state.phase === "completed" || attempt.state.phase === "abandoned") return snapshot;
  const now = Math.max(timestamp, attempt.updatedAtMs);
  let state: State = attempt.state;
  let responses = attempt.responses;
  let { scratch, switches, alerted, notices } = snapshot;
  const replace = (id: QuestionId, r: QuestionResponse) => {
    responses = { ...responses, [id]: r };
  };
  if (state.phase === "session" && state.view.screen === "question" && !restoring) {
    const { questionId, focusedSinceMs } = state.view;
    if (focusedSinceMs !== null) {
      const delta = Math.max(0, Math.min(now, state.deadlineMs) - focusedSinceMs);
      const r = responses[questionId] ?? EMPTY;
      if (delta) replace(questionId, { ...r, timeSpentMs: r.timeSpentMs + delta });
    }
  }
  if (action?.type === "dismiss") notices = [];
  if (action?.type === "hidden" && state.phase === "session" && now < state.deadlineMs) {
    switches++;
    notices = ["You left the exam tab. The session clock continued running.", ...notices.filter(n => !n.startsWith("You left"))];
  }

  // Discard the triggering click after the first transition.
  while (state.phase === "session" || state.phase === "break") {
    const expired: boolean = now >= state.deadlineMs;
    const end: number = expired ? state.deadlineMs : now;
    if (state.phase === "break") {
      if (!expired && action?.type !== "resume") break;
      const receipt: BreakReceipt = {
        startedAtMs: state.startedAtMs, deadlineMs: state.deadlineMs, endedAtMs: end,
        outcome: expired ? "time-expired" : "ended-early",
      };
      state = { ...startSession(exam, 2, end), first: state.first, breakReceipt: receipt };
      action = undefined;
      continue;
    }
    if (!expired && action?.type !== "submit") break;
    const receipt: Omit<SessionReceipt<1>, "session"> = {
      startedAtMs: state.startedAtMs, deadlineMs: state.deadlineMs, endedAtMs: end,
      reason: expired ? "time-expired" : "submitted",
    };
    state = state.session === 1
      ? { phase: "break", first: { ...receipt, session: 1 }, startedAtMs: end,
          deadlineMs: end + exam.break.durationSeconds * 1000 }
      : { phase: "completed", first: state.first, breakReceipt: state.breakReceipt,
          second: { ...receipt, session: 2 } };
    scratch = "";
    notices = [];
    alerted = [];
    action = undefined;
  }

  if (state.phase === "session") {
    const left = state.deadlineMs - now;
    const sessionLength = state.deadlineMs - state.startedAtMs;
    const crossed = [30, 5].filter(minutes => {
      const threshold = minutes * 60_000;
      return sessionLength > threshold && left <= threshold && !alerted.includes(minutes);
    });
    if (crossed.length) {
      alerted = [...alerted, ...crossed];
      notices = [`${crossed.includes(5) ? 5 : 30} minutes or less remaining in Session ${state.session}.`,
        ...notices.filter(n => !n.includes("minutes or less"))];
    }
    const previous = currentId(state)!;
    const requestedId = action?.type === "visit" ? action.id : previous;
    const allowed = requestedId === previous ||
      exam.sessions[state.session - 1].questionIds.some(id => id === requestedId);
    const id = allowed ? requestedId : previous;
    let response = responses[id] ?? EMPTY;
    if (focused && (!response.visitCount || id !== previous)) {
      response = { ...response, visitCount: response.visitCount + 1 };
    }
    if (action?.type === "notes") scratch = action.text;
    response = updateResponse(response, action, now);
    if (response !== EMPTY && responses[id] !== response) replace(id, response);
    state = { ...state, view: { screen: "question", questionId: id, focusedSinceMs: focused ? now : null } } as State;
  }
  return { ...snapshot, scratch, switches, alerted, notices,
    attempt: { ...attempt, updatedAtMs: now, responses, state } };
}

export type Dispatch = (action: Action) => void;
export function status(r?: QuestionResponse) {
  return r?.selectedOption ? (r.flagged ? "both" : "answered") : (r?.flagged ? "flagged" : "blank");
}
export const labels = { answered: "Answered", blank: "Unanswered", flagged: "Flagged", both: "Answered & Flagged" };
