import assert from "node:assert/strict";
import test from "node:test";
import { recentAttempts, storagePrefix, validRun } from "../../lib/attempts.ts";
import { generateMockForm } from "../../data/mockQuestions.ts";
import { createSnapshot } from "../../lib/session.ts";

test("history lists the latest five attempts and skips unrelated or damaged data", () => {
  const { exam, version } = generateMockForm("mock-02");
  const order = exam.sessions.flatMap(session => [...session.questionIds]);
  const records = new Map<string, string>();
  records.set("unrelated", "unrelated");
  records.set(`${storagePrefix()}attempt:${version}:mock-02:invalid`, "{");

  for (let index = 0; index < 7; index++) {
    const attemptId = `attempt:${version}:mock-02:${index}` as const;
    const snapshot = createSnapshot({ exam, contentVersion: version, attemptId }, order, index);
    records.set(storagePrefix() + attemptId, JSON.stringify(snapshot));
  }

  const store = {
    length: records.size,
    key: (index: number) => [...records.keys()][index] ?? null,
    getItem: (key: string) => records.get(key) ?? null,
  };
  assert.deepEqual(recentAttempts(store, version).map(item => item.run), ["6", "5", "4", "3", "2"]);
  assert.deepEqual(recentAttempts(store, version, "user:other"), []);
  assert.deepEqual(recentAttempts(store, "different-version"), []);
});

test("only compact URL-safe attempt identifiers are allowed", () => {
  assert.equal(validRun("mock_3-repeat"), true);
  assert.equal(validRun("a&run=b"), false);
  assert.equal(validRun(""), false);
  assert.equal(validRun("a".repeat(49)), false);
});
