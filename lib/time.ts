import type { QuestionResponse } from "../types/exam.ts";

export const secondsSpent = (response?: QuestionResponse) => Math.floor((response?.timeSpentMs ?? 0) / 1000);

const pad = (n: number) => String(n).padStart(2, "0");
export function clock(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(pad).join(":");
}
