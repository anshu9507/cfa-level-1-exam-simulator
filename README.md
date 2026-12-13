# CFA Level I Exam Simulator

[![Live demo](https://img.shields.io/badge/Live_demo-10_questions-087F72?style=for-the-badge)](https://anshu9507.github.io/cfa-level-1-exam-simulator/?demo) [![Full simulator](https://img.shields.io/badge/Open_simulator-102E49?style=for-the-badge)](https://anshu9507.github.io/cfa-level-1-exam-simulator/) [![Offline](https://img.shields.io/badge/Offline_ZIP-475569?style=for-the-badge)](https://anshu9507.github.io/cfa-level-1-exam-simulator/exam-lab.zip)

Start with **[10 untimed questions](https://anshu9507.github.io/cfa-level-1-exam-simulator/?demo)**, one per topic. Pick an answer to see why each choice is right or wrong. No installation, login or payment is required.

| Practice mode | What to expect |
| --- | --- |
| Quick demo | 10 questions with instant explanations |
| Chapter drills | 93 chapters · 10, 20, 30 or all available questions · timed or untimed |
| Full mocks | 10 forms with two timed sessions, calculator, scratchpad and detailed reports |

**Offline practice** — [Download the ZIP](https://anshu9507.github.io/cfa-level-1-exam-simulator/exam-lab.zip), extract it and open `exam-lab.html` in your browser. The same ZIP is available from the simulator home screen. Progress stays in your browser.

## Inside the simulator

| Timed session | Performance report |
| --- | --- |
| ![Mock exam with question navigation](https://anshu9507.github.io/cfa-level-1-exam-simulator/exam.png) | ![Example report from a partially completed mock](https://anshu9507.github.io/cfa-level-1-exam-simulator/report.png) |

## Development setup

Built with Next.js, React, TypeScript, Tailwind CSS, Lucide and Recharts. GitHub Actions builds the same React interface into a static page, checks the demo offline and captures both previews before deployment.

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
- The 70% target is a study benchmark. Completion is shown separately from accuracy. At least five answers are needed for a topic or chapter rating. The result is not an official prediction.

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

Chapter practice covers 93 modules in the 2026 outline. Each module has eight concept pairs, used to generate eight identification, eight reverse and sixteen paired drills. Thirty worked templates add eight variants each. That gives **3,216 practice items**, including repeated concepts and calculations. These are independent study exercises, not official exam questions or complete coverage of every learning outcome.

Choose a difficulty, set size and timing. Smaller pools use all available matches. Unseen questions come first. Submitted answers update chapter progress on this device. Use **Mistakes only** to retry missed questions. A correct retry clears that question. Skips leave progress unchanged.

The ten mocks use 1,800 distinct prompts with no exact matches in practice. The 2026 allocation places Corporate Issuers in Session 1. The series includes 36 calculation families, paired professional decisions and conceptual checks. The same ideas and cases recur. Difficulty labels are design estimates and have not been calibrated against candidate results. Questions have not been independently reviewed by CFA Institute.

### Study workflow

Choose one or several chapters, enable optional instant feedback for untimed practice, or open a mock after reviewing the timing instructions. Chapter sets autosave locally, including the original deadline. Use **Resume practice** to continue. The study record includes score trends, prior solutions and bookmarks. Earlier mock versions retain read-only summaries where available.

Export a JSON backup before clearing browser data. It includes private notes and answers. Import adds missing records without overwriting existing keys. Keep the file private. Use one tab per attempt.

The calculator includes TVM, cash-flow NPV and conventional IRR, bond price and yield on a coupon date, and sample statistics. In the report, select a retry group to start a new untimed set.

To change a question, edit its template in `data/topics/`, keeping each choice paired with its explanation. The demo uses the final ten templates, one per topic. Keep these together when extending the bank. Bump `releaseVersion` whenever answers or ordering change so previous attempts retain a distinct storage key.

This is a self-study tool. Answer keys and timestamps live in the browser and can be inspected or modified. It is unsuitable for proctored assessments. This independent project has no affiliation with CFA Institute.
