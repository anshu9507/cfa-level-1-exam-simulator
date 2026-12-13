import { useState } from "react";
import {
  calculate,
  initialCalc,
  initialInputs,
  operators,
  pretty,
  solveTVM,
  tvmKeys,
  type Field,
} from "../../lib/calculator";

export function CalculatorPanel() {
  const [financial, setFinancial] = useState(false);
  const [calc, setCalc] = useState(initialCalc);
  const [inputs, setInputs] = useState(initialInputs);
  const [target, setTarget] = useState<Field>("FV");
  const [answer, setAnswer] = useState("");
  const press = (key: string) => setCalc(c => calculate(c, key));
  return <div>
    <div className="cb-row">
      <button aria-pressed={!financial} onClick={() => setFinancial(false)}>Scientific</button>
      <button aria-pressed={financial} onClick={() => setFinancial(true)}>Financial · TVM</button>
    </div>
    {!financial ? <>
      <div className="cb-display"><small>{calc.memory !== 0 ? "M  " : ""}{calc.op ? `${calc.lhs} ${calc.op}` : "Immediate execution"}</small>
        <output aria-label="Calculator result">{calc.display}</output></div>
      <div className="cb-keys">
        {["MC","MR","M+","M−","AC", "ln","log","eˣ","xʸ","⌫",
          "7","8","9","÷","√", "4","5","6","×","x²", "1","2","3","−","1/x",
          "0",".","±","+","=", "sin","cos","tan","π","%"].map(k =>
          <button
            key={k}
            className={k === "=" ? "cb-primary" : operators.includes(k) ? "cb-tint" : ""}
            onClick={() => press(k)}
          >{k}</button>)}
      </div>
      <p className="cb-muted">Left to right · Angles in radians · % divides by 100.</p>
    </> : <form className="cb-tvm" onSubmit={e => {
      e.preventDefault();
      try { setAnswer(`${target} = ${pretty(solveTVM(inputs, target))}${target === "I/Y" ? "%" : ""}`); }
      catch (error) { setAnswer((error as Error).message); }
    }}>
      <p>Annual compounding, year-end payments. Enter cash paid as negative and cash received as positive.</p>
      <label>Solve for<select value={target} onChange={e => { setTarget(e.target.value as Field); setAnswer(""); }}>
        {tvmKeys.map(k => <option key={k}>{k}</option>)}
      </select></label>
      {tvmKeys.filter(k => k !== target).map(k => <label key={k}>{k}{k === "I/Y" ? " (%)" : k === "N" ? " (years)" : ""}
        <input type="number" required step="any" value={inputs[k]} onChange={e => {
          setInputs({ ...inputs, [k]: e.target.value }); setAnswer("");
        }} /></label>)}
      <div className="cb-row"><button type="submit" className="cb-primary">Compute {target}</button>
        <button type="button" onClick={() => { setInputs(initialInputs); setAnswer(""); }}>Clear</button></div>
      <output aria-live="polite">{answer}</output>
    </form>}
  </div>;
}
