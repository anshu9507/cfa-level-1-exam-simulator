import { Clock3, Eraser, Flag, Strikethrough } from "lucide-react";
import {
  OPTION_IDS,
  type OptionId,
  type Question,
  type QuestionResponse,
} from "../../types/exam";
import type { Dispatch } from "../../lib/session";
import { secondsSpent } from "../../lib/time";

export function QuestionPanel({ question, response, dispatch, number, count }: {
  question: Question; response: QuestionResponse; dispatch: Dispatch; number: number; count: number;
}) {
  const eliminated: readonly OptionId[] = response.eliminatedOptions;
  return <article className="cb-card cb-question">
    <div className="cb-row cb-between cb-wrap">
      <div className="cb-row cb-wrap">
        <h1 tabIndex={-1} id="cb-question-heading">Question {number} of {count}</h1>
        <span className="cb-muted cb-row"><Clock3 />{secondsSpent(response)}s on question</span>
      </div>
      <button
        aria-pressed={response.flagged}
        className={response.flagged ? "cb-flagged" : ""}
        onClick={() => dispatch({ type: "flag" })}
      >
        <Flag fill={response.flagged ? "currentColor" : "none"} />{response.flagged ? "Flagged for Review" : "Flag for Review"}
      </button>
    </div>
    <div className="cb-stem">{question.stem}</div>
    {question.exhibits?.map((e, i) => <div className="cb-exhibit" key={i}>
      <table><caption>{e.caption}</caption>
        <thead><tr>{e.columns.map((s, j) => <th scope="col" key={j}>{s}</th>)}</tr></thead>
        <tbody>{e.rows.map((row, j) => <tr key={j}>{row.map((cell, k) =>
          <td key={k}>{typeof cell === "number" ? cell.toLocaleString("en-US", { maximumFractionDigits: 10 }) : cell}</td>)}</tr>)}</tbody>
      </table>
    </div>)}
    <fieldset aria-label="Select one answer">
      {OPTION_IDS.map(opt => {
        const crossed = eliminated.includes(opt);
        const chosen = response.selectedOption === opt;
        return <div key={opt} className={`cb-choice ${chosen ? "cb-selected" : ""}`}>
          <label>
            <input type="radio" name={question.id} value={opt} checked={chosen}
              onChange={() => dispatch({ type: "choose", option: opt })} />
            <b>{opt}.</b><span className={crossed ? "cb-crossed" : ""}>{question.options[opt]}</span>
          </label>
          <button className="cb-icon" aria-pressed={crossed} aria-label={`${crossed ? "Restore" : "Strike through"} option ${opt}`}
            title={crossed ? "Restore option" : "Strike through option"} onClick={() => dispatch({ type: "strike", option: opt })}>
            <Strikethrough />
          </button>
        </div>;
      })}
    </fieldset>
    <button
      className="cb-link"
      disabled={!response.selectedOption}
      onClick={() => dispatch({ type: "choose", option: null })}
    >
      <Eraser /> Clear answer
    </button>
  </article>;
}
