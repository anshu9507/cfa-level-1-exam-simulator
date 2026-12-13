import { MOCK_IDS, STORAGE_VERSION, type MockId, type UserId } from "../types/exam.ts";
import type { Snapshot } from "./session.ts";

export interface RecentAttempt {
  mock: MockId;
  run: string;
  updatedAt: number;
  answered: number;
  complete: boolean;
}

export function validRun(value: string) {
  return /^[a-zA-Z0-9_-]{1,48}$/.test(value);
}

export function storagePrefix(user: UserId = "user:local") {
  return `cfa:l1:v${STORAGE_VERSION}:${user}:`;
}

// Only read the current user's mock records. The simulator validates the full
// snapshot again when it opens, so an old or damaged entry can't block the menu.
export function recentAttempts(
  store: Pick<Storage, "length" | "key" | "getItem">,
  version: string,
  user: UserId = "user:local",
): RecentAttempt[] {
  const prefix = `${storagePrefix(user)}attempt:${version}:`;
  const entries: RecentAttempt[] = [];

  for (let index = 0; index < store.length; index++) {
    const key = store.key(index);
    if (!key?.startsWith(prefix)) continue;

    const [id, run, ...extra] = key.slice(prefix.length).split(":");
    const mock = MOCK_IDS.find(candidate => candidate === id);
    if (!mock || !run || !validRun(run) || extra.length) continue;

    try {
      const raw = store.getItem(key);
      if (!raw) continue;
      const saved: Snapshot = JSON.parse(raw);
      const { attempt } = saved;
      if (
        saved.schemaVersion !== STORAGE_VERSION ||
        attempt.kind !== "mock" ||
        attempt.userId !== user ||
        attempt.contentVersion !== version ||
        attempt.mockId !== mock ||
        storagePrefix(user) + attempt.id !== key ||
        !Number.isFinite(attempt.updatedAtMs) ||
        !["session", "break", "completed"].includes(attempt.state.phase)
      ) continue;

      entries.push({
        mock,
        run,
        answered: Object.values(attempt.responses).filter(answer => answer?.selectedOption).length,
        updatedAt: attempt.updatedAtMs,
        complete: attempt.state.phase === "completed",
      });
    } catch {
      // Leave unreadable data in place so a different release can recover it.
      continue;
    }
  }

  return entries.sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 5);
}
