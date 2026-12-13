import type { Exhibit, NonEmpty, Question, TopicId } from "../../types/exam.ts";

export type Answer = readonly [text: string, rationale: string];
interface QuestionCase {
  stem: string;
  exhibit?: Exhibit;
  keyRule: string;
  steps: NonEmpty<string>;
  correct: Answer;
  wrong: readonly [Answer, Answer];
}
export interface Template {
  topic: TopicId;
  slug: string;
  chapter: string;
  difficulty: NonNullable<Question["difficulty"]>;
  create: (variant: number) => QuestionCase;
}
export const fmt = (x: number, places = 2) => x.toLocaleString("en-US", {
  minimumFractionDigits: places, maximumFractionDigits: places,
});
export const pct = (x: number, places = 2) => `${fmt(100 * x, places)}%`;
export const usd = (x: number, places = 2) => `$${fmt(x, places)}`;
export const table = (caption: string, rows: Exhibit["rows"]): Exhibit =>
  ({ caption, columns: ["Input", "Value"], rows });
