import { useState } from "react";
import { mockQuestions, mockSolutions, modules, practiceBank } from "../data/mockQuestions";
import { OPTION_IDS, TOPIC_NAMES, type OptionId } from "../types/exam";

const questions = mockQuestions.slice(-10);

function matchingChapter(id: string) {
  return modules.find(m => practiceBank(m).some(i => i.question.id === id))?.chapter ?? "";
}
export default function QuickDemo() {
  const [answers, setAnswers] = useState<OptionId[]>([]);
  const [index, setIndex] = useState(0);
  const question = questions[index];
  const selected = answers[index];
  const score = answers.filter((answer, i) =>
    mockSolutions.find(key => key.questionId === questions[i].id)?.correctOption === answer
  ).length;
  const key = question && mockSolutions.find(item => item.questionId === question.id)!;

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex justify-between">
          <a className="underline" href="?">All tests</a>
          <span>{score} correct · {answers.length} of 10 answered</span>
        </div>
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          {question ? <>
            <p className="font-medium text-teal-800">Question {index + 1} of 10 · {TOPIC_NAMES[question.topicId]}</p>
            <h1 className="my-5 text-lg font-semibold">{question.stem}</h1>
            {OPTION_IDS.map(option => (
              <button key={option} disabled={!!selected} onClick={() => setAnswers([...answers, option])}
                className={"mb-3 block w-full rounded-xl border p-4 text-left " +
                  (!selected ? "border-slate-300 hover:bg-teal-50" :
                   option === key.correctOption ? "border-teal-600 bg-teal-50" :
                   option === selected ? "border-rose-500 bg-rose-50" : "border-slate-200")}>
                <strong>{option}. </strong>{question.options[option]}
                {selected && <span className="mt-1 block text-sm">{key.optionExplanations[option]}</span>}
              </button>
            ))}
            {selected && <div role="status">
              <h2 className="font-bold">{selected === key.correctOption ? "Correct" : "Correct answer " + key.correctOption}</h2>
              <p className="my-2">{key.keyRule}</p>
              <p>{key.steps[0]}</p>
              <button className="mt-5 rounded-lg bg-teal-700 px-5 py-3 text-white"
                onClick={() => { setIndex(index + 1); window.scrollTo(0, 0); }}>
                {index === 9 ? "See results" : "Next question"}
              </button>
            </div>}
          </> : <>
            <h1 className="text-2xl font-bold">Demo complete · {score}/10</h1>
            <p className="my-3">One question per topic. Use the chapter drills to revisit missed concepts.</p>
            {questions.map((item, i) => <p className="mb-2" key={item.id}>
              {answers[i] === mockSolutions.find(solution => solution.questionId === item.id)?.correctOption ? "✓" : "Review"} · <a className="underline" href={"?chapter=" + encodeURIComponent(matchingChapter(item.id))}>{matchingChapter(item.id)}</a>
            </p>)}
            <a className="mt-5 inline-block font-semibold text-teal-800 underline" href="?">Choose a practice session</a>
          </>}
        </section>
      </div>
    </main>
  );
}
