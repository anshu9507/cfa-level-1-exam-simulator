import { cashFlowValue, internalRate } from "../../lib/calculator.ts";
import { WEIGHTS } from "../../lib/analytics.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { modules, practiceBank, pickSet, generateMockExams, generateMockForm } from "../../data/mockQuestions.ts";
import { buildAnalytics, filterReview } from "../../lib/analytics.ts";
import { advance, createSnapshot, restore, updateResponse, EMPTY } from "../../lib/session.ts";
import { EXAM_RULES, MOCK_IDS, OPTION_IDS } from "../../types/exam.ts";

const form = generateMockForm("mock-01");
const { exam, version } = form;
const order = exam.sessions.flatMap(session => [...session.questionIds]);
const firstId = order[0];
const config = { exam, contentVersion: version, attemptId: "attempt:unit" } as const;

function start() {
  return advance(createSnapshot(config, order, 0), exam, 0, true);
}

test("every mock has two complete sessions with independent response IDs", () => {
  const release = generateMockExams();
  const ids = new Set<string>();
  for (const mockId of MOCK_IDS) {
    for (const session of release.mocks[mockId].sessions) {
      assert.equal(session.questionIds.length, 90);
      assert.equal(session.durationSeconds, 8100);
      for (const id of session.questionIds) ids.add(id);
    }
  }
  assert.equal(ids.size, 1800);
  assert.equal(release.solutions.length, ids.size);
  for (const solution of release.solutions) assert.ok(ids.has(solution.questionId));
});

test("striking the selected answer clears it and choosing it again restores it", () => {
  const selected = updateResponse(EMPTY, { type: "choose", option: "A" }, 10);
  const crossed = updateResponse(selected, { type: "strike", option: "A" }, 20);
  assert.equal(crossed.selectedOption, null);
  assert.deepEqual(crossed.eliminatedOptions, ["A"]);
  const restored = updateResponse(crossed, { type: "choose", option: "A" }, 30);
  assert.deepEqual(restored.eliminatedOptions, []);
  assert.equal(restored.selectedOption, "A");
});

test("focus loss pauses question telemetry while the countdown continues", () => {
  const hidden = advance(start(), exam, 1250, false, { type: "hidden" });
  const returned = advance(hidden, exam, 6250, true);
  const next = advance(returned, exam, 7000, true, { type: "visit", id: order[1] });
  assert.equal(next.attempt.responses[firstId]?.timeSpentMs, 2000);
  assert.equal(next.switches, 1);
  assert.deepEqual(restore(JSON.stringify(next), start(), exam), next);
});

test("a click on the deadline cannot change the first session", () => {
  const end = EXAM_RULES.sessionSeconds * 1000;
  const locked = advance(start(), exam, end, true, { type: "choose", option: "C" });
  assert.equal(locked.attempt.state.phase, "break");
  assert.equal(locked.attempt.responses[firstId]?.selectedOption, null);
  const second = advance(locked, exam, end + 1, true, { type: "resume" });
  const attempt = advance(second, exam, end + 2, true, { type: "visit", id: firstId });
  const result = advance(attempt, exam, end + 3, true, { type: "choose", option: "B" });
  assert.equal(result.attempt.responses[firstId]?.selectedOption, null);
});

test("waking after both deadlines finishes the exam and excludes the break", () => {
  const { attempt } = advance(start(), exam, 20_000_000, false);
  const report = buildAnalytics({ ...form, attempt });
  assert.equal(report.elapsed, 16_200);
  assert.equal(report.overall.skipped, 180);
  assert.equal(report.overall.accuracy, null);
});

test("accuracy excludes skips and a slow wrong answer counts as a time trap", () => {
  const solution = form.solutions.find(item => item.questionId === firstId)!;
  const wrong = OPTION_IDS.find(id => id !== solution.correctOption)!;
  const answered = advance(start(), exam, 90_001, true, { type: "choose", option: wrong });
  const pause = advance(answered, exam, 90_002, true, { type: "submit" });
  const resumed = advance(pause, exam, 100_000, true, { type: "resume" });
  const secondId = exam.sessions[1].questionIds[0];
  const key = form.solutions.find(item => item.questionId === secondId)!;
  const correct = advance(resumed, exam, 101_000, true, { type: "choose", option: key.correctOption });
  const { attempt } = advance(correct, exam, 102_000, true, { type: "submit" });
  const report = buildAnalytics({ ...form, attempt });
  assert.equal(report.overall.accuracy, 50);
  assert.equal(report.overall.skipped, 178);
  assert.equal(report.overall.score, 100 / 180);
  assert.deepEqual(filterReview(report.rows, { filter: "Time traps" }).map(row => row.id), [firstId]);
});


test("30-minute and 5-minute notices each fire once per session", () => {
  const end = EXAM_RULES.sessionSeconds * 1000;
  const early = advance(start(), exam, end - 1_800_001, true);
  assert.deepEqual(early.alerted, []);
  const warning = advance(early, exam, end - 1_800_000, true);
  assert.deepEqual(warning.alerted, [30]);
  const dismissed = advance(warning, exam, end - 1_799_999, true, { type: "dismiss" });
  assert.deepEqual(dismissed.notices, []);
  const last = advance(dismissed, exam, end - 300_000, true);
  assert.deepEqual(last.alerted, [30, 5]);
  assert.equal(last.notices.length, 1);
  const pause = advance(last, exam, end, true);
  assert.deepEqual(pause.alerted, []);
});

test("restore rejects inconsistent answers, corrupt metadata and mismatched question order", () => {
  const saved = start();
  const invalid = [
    { ...saved, revision: -1 },
    { ...saved, notices: [null] },
    { ...saved, switches: -2 },
    { ...saved, order: [...order].reverse() },
    {
      ...saved,
      attempt: {
        ...saved.attempt,
        responses: { [firstId]: { ...EMPTY, selectedOption: "B", eliminatedOptions: ["B"] } },
      },
    },
  ];
  for (const record of invalid) {
    assert.throws(() => restore(JSON.stringify(record), saved, exam));
  }
});

test("the break ends on time, clears the scratchpad and starts a fresh session", () => {
  const notes = advance(start(), exam, 1000, true, { type: "notes", text: "Cash flows" });
  const pause = advance(notes, exam, 2000, true, { type: "submit" });
  assert.equal(pause.scratch, "");
  const end = 2000 + exam.break.durationSeconds * 1000;
  const next = advance(pause, exam, end + 5000, true);
  const { state } = next.attempt;
  assert.ok(state.phase === "session" && state.session === 2);
  assert.equal(state.startedAtMs, end);
  assert.equal(state.deadlineMs, end + EXAM_RULES.sessionSeconds * 1000);
});

test("all modules have complete distinct practice items and favor unseen questions", () => {
  assert.equal(modules.length, 93);
  const prompts = new Set<string>();
  for (const chapter of modules) {
    const bank = practiceBank(chapter);
    assert.ok(bank.length >= 32 && bank.length <= 48);
    assert.equal(new Set(bank.map(item => item.question.difficulty)).size, 3);
    const seen = Object.fromEntries(bank.slice(0, 10).map(item =>
      [item.question.id, { correct: true, attempts: 1 }]));
    const next = pickSet(bank, seen, 20, 1234);
    assert.equal(next.length, 20);
    assert.ok(next.every(item => !seen[item.question.id]));
    for (const { question, solution } of bank) {
      assert.equal(question.moduleId, chapter.moduleId);
      assert.equal(solution.questionId, question.id);
      assert.equal(new Set(Object.values(question.options)).size, 3);
      assert.ok(question.options[solution.correctOption]);
      for (const option of OPTION_IDS) assert.ok(solution.optionExplanations[option]);
      prompts.add(question.stem + JSON.stringify(question.exhibits));
    }
  }
  assert.equal(prompts.size, 3216);
});

test("mock prompts differ across the entire series", () => {
  const { questions } = generateMockExams();
  assert.equal(new Set(questions.map(q => q.stem + JSON.stringify(q.exhibits))).size, 1800);
});

test("practice and mocks do not share prompts or IDs and every form follows 2026 weights", () => {
  const bank = modules.flatMap(practiceBank);
  const prompts = new Set(bank.map(i => i.question.stem));
  const ids = new Set(bank.map(i => i.question.id));
  const mixes = new Set<string>();
  for (const id of MOCK_IDS) {
    const { exam, questions } = generateMockForm(id);
    mixes.add(["easy","medium","hard"].map(d => questions.filter(q => q.difficulty === d).length).join(","));
    for (const q of questions) {
      assert.ok(!prompts.has(q.stem) && !ids.has(q.id));
      assert.equal(new Set(Object.values(q.options)).size,3);
      assert.ok(!Object.values(q.options).some(v => /NaN|Infinity/.test(v)));
      const first = exam.sessions[0].questionIds.some(key => key === q.id);
      assert.equal(first, ["ethics","economics","quant","fsa","corporate-issuers"].includes(q.topicId));
    }
    for (const [topic,[min,max]] of Object.entries(WEIGHTS)) {
      const weight = questions.filter(q => q.topicId === topic).length / 1.8;
      assert.ok(weight >= min && weight <= max);
    }
  }
  assert.equal(mixes.size,1);
  for (const {question} of bank.filter(i => i.question.stem.startsWith("Match these"))) {
    assert.equal(new Set(Object.values(question.options).flatMap(choice => choice.split(" / "))).size,6);
  }
});

test("cash flow worksheets reproduce known values and reject ambiguous IRR", () => {
  assert.ok(Math.abs(cashFlowValue([-100,110],0.1)) < 1e-9);
  assert.ok(Math.abs(internalRate([-100,0,121])-0.1) < 1e-9);
  assert.throws(() => internalRate([-100,250,-120]));
});
