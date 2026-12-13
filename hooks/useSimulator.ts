"use client";

import { useEffect, useRef, useState } from "react";
import type { MockAttempt, QuestionId } from "../types/exam";
import { advance, createSnapshot, phaseKey, restore } from "../lib/session";
import type { Action, AttemptConfig, Snapshot } from "../lib/session";

export interface SimulatorConfig extends AttemptConfig {
  onComplete?: (attempt: MockAttempt) => void;
  /** Reopen an existing report without firing a fresh submission event. */
  onRestoreCompleted?: (attempt: MockAttempt) => void;
}

const CHECKPOINT_MS = 5_000;

export function useSimulator(props: SimulatorConfig, key: string, order: QuestionId[]) {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(false);
  const send = useRef<(a: Action, phase: string) => void>(() => {});
  const callback = useRef(props.onComplete);
  useEffect(() => { callback.current = props.onComplete; }, [props.onComplete]);
  // Runner is keyed by attempt, user, mock and immutable content version.
  const initial = useRef({ props, key, order });

  useEffect(() => {
    const { props: config, key: storageKey, order: ids } = initial.current;
    const exam = config.exam;
    let active = true;
    let available = true;
    let lastWrite = 0;
    let lastRaw: string | null = null;
    let hidden = document.hidden;
    let focus = document.hasFocus();
    let data = createSnapshot(config, ids, Date.now());

    function fail(message: string) {
      active = false;
      setError(message);
    }
    try { lastRaw = localStorage.getItem(storageKey); }
    catch { available = false; setOffline(true); }
    if (lastRaw !== null) {
      try { data = restore(lastRaw, data, exam); }
      catch {
        fail("This saved attempt could not be verified. Its data was preserved. Reopen the original version or use a new attempt ID.");
        return;
      }
    }

    const conflict = "This attempt changed in another tab. Close the other tab, then reload to continue from the latest save.";

    function save() {
      if (!available || !active) return;
      try {
        if (localStorage.getItem(storageKey) !== lastRaw) { fail(conflict); return; }
        const next = { ...data, revision: data.revision + 1 };
        const raw = JSON.stringify(next);
        localStorage.setItem(storageKey, raw);
        lastRaw = raw;
        data = next;
        lastWrite = Date.now();
      } catch { available = false; setOffline(true); }
    }

    function update(action?: Action, flush = false, restoring = false) {
      if (!active) return;
      const before = data.attempt.state;
      if (before.phase === "completed") {
        if (restoring) {
          setSnapshot(data);
          config.onRestoreCompleted?.(data.attempt);
        }
        return;
      }
      const now = Date.now();
      const next = advance(data, exam, now, focus && !hidden, action, restoring);
      const changed = phaseKey(before) !== phaseKey(next.attempt.state);
      const alertChanged = data.alerted !== next.alerted;
      data = next;
      if (action || changed || flush || alertChanged || now - lastWrite >= CHECKPOINT_MS) save();
      if (!active) return;
      setSnapshot(data);
      if (changed && data.attempt.state.phase === "completed") callback.current?.(data.attempt);
    }
    send.current = (action, phase) => {
      if (phase === phaseKey(data.attempt.state)) update(action);
    };

    function visibility() {
      const left = document.hidden && !hidden;
      hidden = document.hidden;
      focus = document.hasFocus();
      update(left ? { type: "hidden" } : undefined, true);
    }

    function blur() { focus = false; update(undefined, true); }

    function regain() { focus = true; hidden = document.hidden; update(undefined, true); }

    function onStorage(e: StorageEvent) {
      if (!available || (e.key !== storageKey && e.key !== null)) return;
      try {
        if (localStorage.getItem(storageKey) !== lastRaw) fail(conflict);
      } catch {
        available = false;
        setOffline(true);
      }
    }

    update(undefined, true, true);
    const timer = window.setInterval(() => update(), 500);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", blur);
    window.addEventListener("focus", regain);
    window.addEventListener("pagehide", blur);
    window.addEventListener("pageshow", visibility);
    window.addEventListener("storage", onStorage);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("blur", blur);
      window.removeEventListener("focus", regain);
      window.removeEventListener("pagehide", blur);
      window.removeEventListener("pageshow", visibility);
      window.removeEventListener("storage", onStorage);
      if (active && data.attempt.state.phase !== "completed") {
        data = advance(data, exam, Date.now(), false);
        save();
      }
      active = false;
    };
  }, []);
  function dispatch(action: Action) {
    if (snapshot) send.current(action, phaseKey(snapshot.attempt.state));
  }
  return { snapshot, dispatch, offline, error };
}
