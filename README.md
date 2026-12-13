# Level I Exam Lab

A browser-based CFA Level I practice simulator built with Next.js, React, TypeScript, Tailwind CSS, Lucide and Recharts. Take a timed mock or try a single chapter, then review how accuracy and pacing varied by topic.

## Run locally

Use Node.js 24 and npm. The app runs without an account, database or API key.

```sh
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a quick tour, expand a topic under **Chapter practice**, choose **Untimed**, select an answer and submit. The report includes the full solution and the reasoning behind both distractors.

## Full mocks

Each of the ten mock forms contains two sessions of 90 questions. Each session lasts 135 minutes, with an optional 30-minute break in between. Submitting a session locks its answers and clears its scratchpad. The calculator supports scientific operations and end-of-year cash flows.

| Session | Practice topics |
| --- | --- |
| 1 | Ethics, Quantitative Methods, Economics, Financial Statement Analysis |
| 2 | Corporate Issuers, Equity, Fixed Income, Derivatives, Alternative Investments, Portfolio Management |

**Open or resume** uses the default attempt for the selected form. **New attempt** creates a separate URL. The menu lists the five most recent attempts on this device, including completed reports. Bookmark older attempts to revisit them. The browser stores mock progress locally. Chapter drills are single-use and reset on reload.

The clock uses absolute deadlines, so it keeps running if the tab closes. Individual question time counts focused intervals. If a browser closes unexpectedly, a few seconds of focused time can be lost between checkpoints.

## Interpreting a report

- Score divides correct answers by all assigned questions. Accuracy divides them by attempted questions.
- An incorrect answer taking more than 90 seconds is a time trap. Flagged conversion measures how many flagged questions were answered correctly.
- Priority chapters fall below 60% accuracy. The report sorts them by the midpoint of the topic weight range. Strong chapters require more than 75% accuracy, at least 80% coverage and an average pace of 90 seconds or faster.
- The 70% target is a study benchmark. The percentile comes from an illustrative distribution. Neither predicts an official result.

## Code map

| Path | Responsibility |
| --- | --- |
| `app/` | App Router entry, metadata and shared styles |
| `components/ExamApp.tsx` | Reads the selected mock and switches between the simulator and the report |
| `components/exam/` | Question, navigator, calculator, session controls and dialogs |
| `components/analytics/` | Report cards, charts, diagnostics and solution review |
| `hooks/useSimulator.ts` | Browser events, timer ticks, storage conflicts and autosave |
| `lib/attempts.ts` | Recent mock attempts and storage keys |
| `lib/session.ts` | Applies elapsed time and user actions to an attempt |
| `lib/analytics.ts` | Scores responses and builds topic and chapter summaries |
| `lib/calculator.ts` | Scientific keypad and time value of money calculations |
| `types/exam.ts` | Content, response and attempt contracts |
| `data/topics/` | Question templates and formatting helpers |
| `data/mockQuestions.ts` | Deterministic form generation, chapter lists and answer keys |

The session logic takes a timestamp as input. Tests can advance a full exam in one call without waiting for a real countdown. The web app and offline build both render the same React components.

## Development

| Command | Purpose |
| --- | --- |
| `npm run format` | Apply Prettier to source files |
| `npm test` | Run unit tests for timing, scoring, calculator logic and exam generation |
| `npm run check` | Type-check, run unit tests and build both versions |
| `npm run start` | Serve the production Next.js build after running checks |
| `npm run build:offline` | Create a self-contained `dist/exam-lab.html` |

On a machine with Node.js 24, the core tests also run directly with `node --test tests/unit/*.test.ts` before installing dependencies. The test suite uses the built-in Node test runner.

For the browser test, run `npx playwright install chromium` once, then `npm run test:e2e`. Playwright starts a local server on port 3100. The GitHub Actions workflow also runs these checks on pushes and pull requests.

Use the local web server for dependable progress recovery. Browser rules for local file storage vary, so the offline build is best for disposable sessions.

## Content and scope

The question bank contains **20 original templates**, two per topic. The generator varies inputs, scenarios and choice order across 1,800 question slots. Some concepts and wording repeat. Chapter practice covers the 20 included chapters. The four-topic and six-topic session split is a custom study format.

To change a question, edit its template in `data/topics/`, keeping each choice paired with its explanation. The current allocation expects two templates per topic. If you change this count, update `makeSession` and its tests together. Bump `releaseVersion` whenever answers or ordering change so previous attempts retain a distinct storage key.

This is a self-study tool. Answer keys and timestamps live in the browser and can be inspected or modified. It is unsuitable for proctored assessments. This independent project has no affiliation with CFA Institute.
