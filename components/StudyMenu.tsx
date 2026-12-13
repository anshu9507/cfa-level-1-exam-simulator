import AttemptHistory from "./AttemptHistory";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { generateChapterTests, mockQuestions } from "../data/mockQuestions";
import { MOCK_IDS, type MockId } from "../types/exam";
import ChapterPractice from "./ChapterPractice";

const curriculum = generateChapterTests();
const topics = Object.values(curriculum.topics);

export default function StudyMenu() {
  const [mock, setMock] = useState<MockId>(MOCK_IDS[0]);
  const [practice, setPractice] = useState<{ index: number; timed: boolean } | null>(null);

  if (practice) return <ChapterPractice {...practice} />;

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12 text-slate-900">
      <div className="mx-auto max-w-4xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-teal-700">Level I Exam Lab</p>
        <h1 className="my-3 text-3xl font-bold tracking-tight">Choose a practice session</h1>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <a href="?demo" className="rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white hover:bg-teal-800">Try 10 questions</a>
          <span className="text-sm text-slate-600">Untimed · Instant explanations · No sign-up</span>
        </div>
        {window.location.hostname === "anshu9507.github.io" && (
          <a className="mt-4 inline-block text-sm text-teal-800 underline" href="./exam-lab.html" download>Download offline HTML</a>
        )}
        <section className="my-8 rounded-2xl bg-slate-900 p-6 text-white">
          <h2 className="text-xl font-semibold">Full mock exam</h2>
          <p className="mt-2 text-slate-200">Two 135-minute sessions of 90 questions each, with an optional 30-minute break.</p>
          <div className="my-5 flex flex-wrap items-center gap-3">
            <select
              aria-label="Mock exam"
              className="rounded-lg bg-white px-4 py-3 text-slate-900"
              value={mock}
              onChange={event => setMock(event.target.value as MockId)}
            >
              {MOCK_IDS.map(id => <option key={id} value={id}>Mock {id.slice(-2)}</option>)}
            </select>
            <a className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-3 hover:bg-teal-600"
              href={`?mock=${mock}`}>Open or resume <ArrowRight size={16} /></a>
            <button
              className="px-3 py-2 underline"
              onClick={() => window.location.assign(`?mock=${mock}&run=${Date.now()}`)}
            >
              New attempt
            </button>
          </div>
          <p className="text-sm text-slate-300">Mocks reuse 30 question templates. You can resume saved attempts on this device. Timers keep running when the tab closes.</p>
        </section>
        <AttemptHistory />
        <h2 className="text-xl font-semibold">Chapter practice</h2>
        <p className="my-2 text-slate-600">One worked question per chapter. Try it untimed or with a 90-second limit.</p>
        {topics.map(topic => (
          <details key={topic.id} className="border-b border-slate-200 py-4">
            <summary className="cursor-pointer font-semibold">{topic.title}</summary>
            {topic.modules.map(chapter => {
              const index = mockQuestions.findIndex(question => question.moduleId === chapter.id);
              return (
                <div key={chapter.id} className="mt-3 flex flex-wrap items-center gap-4">
                  <span className="mr-auto">{chapter.title}</span>
                  {[false, true].map(timed => (
                    <button key={String(timed)} className="rounded-lg border border-teal-700 px-3 py-2 text-sm text-teal-800 hover:bg-teal-50"
                      onClick={() => setPractice({ index, timed })}>{timed ? "Timed" : "Untimed"}</button>
                  ))}
                </div>
              );
            })}
          </details>
        ))}
        <p className="mt-8 text-sm text-slate-500">Independent study project. No affiliation with CFA Institute.</p>
      </div>
    </main>
  );
}
