import { useState } from "react";
import {
  calculate, cashFlowValue, internalRate,
  initialCalc,
  initialInputs,
  operators,
  pretty,
  solveTVM,
  tvmKeys,
  type Field,
} from "../../lib/calculator";

export function CalculatorPanel() {
  const [worksheet,setWorksheet] = useState(false);
  const [financial, setFinancial] = useState(false);
  const [calc, setCalc] = useState(initialCalc);
  const [inputs, setInputs] = useState(initialInputs);
  const [target, setTarget] = useState<Field>("FV");
  const [answer, setAnswer] = useState("");
  const press = (key: string) => setCalc(c => calculate(c, key));
  return <div>
    <div className="cb-row cb-wrap">
      <button aria-pressed={!worksheet && !financial} onClick={() => {setFinancial(false);setWorksheet(false);}}>Scientific</button>
      <button aria-pressed={!worksheet && financial} onClick={() => {setFinancial(true);setWorksheet(false);}}>Financial · TVM</button>
      <button aria-pressed={worksheet} onClick={() => setWorksheet(true)}>Worksheets</button>
    </div>
    {worksheet ? <Worksheet/> : !financial ? <>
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

function Worksheet() {
  const [kind, setKind] = useState("Cash flows");
  const [values, setValues] = useState("");
  const [rate, setRate] = useState("5");
  const [frequency,setFrequency] = useState(2);
  const [result,setResult] = useState("");
  const [history,setHistory] = useState<string[]>([]);
  function run() {
    try {
      const input = values.trim().split(/[,\s]+/).map(Number);
      const r = Number(rate)/100;
      if (!values.trim() || !input.every(Number.isFinite) || !rate || r <= -1) throw Error("Check the values and rate.");
      let output: string;
      if (kind === "Statistics") {
        if (input.length < 2) throw Error("Enter at least two observations.");
        const mean = input.reduce((a,b) => a+b,0)/input.length;
        const variance = input.reduce((sum,x) => sum + (x-mean)**2,0)/(input.length-1);
        output = "Mean " + pretty(mean) + " · Sample SD " + pretty(Math.sqrt(variance));
      } else if (kind === "Cash flows") {
        output = "NPV " + pretty(cashFlowValue(input,r));
        try { output += " · IRR " + pretty(100*internalRate(input)) + "%"; }
        catch { output += " · No supported unique IRR"; }
      } else {
        const [face, coupon, years, price] = input;
        const periods = years * frequency;
        if (!(face > 0 && coupon >= 0 && Number.isInteger(periods) && periods > 0 && periods <= 1200)
          || input.length > 4 || (price !== undefined && price <= 0)) throw Error("Check par, coupon, term and optional price.");
        const payments = Array<number>(periods).fill(face*coupon/100/frequency);
        payments[periods-1] += face;
        output = "Price " + pretty(cashFlowValue([0,...payments],r/frequency));
        if (price) output += " · Nominal YTM " + pretty(100*frequency*internalRate([-price,...payments])) + "%";
      }
      setResult(output);
      setHistory(prev => [kind + " (" + values + ") " + output,...prev].slice(0,5));
    } catch (error) {setResult((error as Error).message);}
  }
  return <div className="cb-tvm">
    <select aria-label="Worksheet" value={kind} onChange={e => {setKind(e.target.value);setValues("");setResult("");}}>
      <option>Cash flows</option><option>Bond</option><option>Statistics</option>
    </select>
    <label>{kind === "Bond" ? "Par, annual coupon %, years, optional market price. Settle on coupon date." :
      kind === "Statistics" ? "Observations separated by commas" : "Initial investment (negative), then equal-period cash flows"}
      <input value={values} onChange={e => {setValues(e.target.value);setResult("");}}/>
    </label>
    {kind !== "Statistics" && <label>{kind === "Bond" ? "Nominal annual yield %" : "Rate per period %"}
      <input type="number" step="any" value={rate} onChange={e => {setRate(e.target.value);setResult("");}}/></label>}
    {kind === "Bond" && <label>Payments per year<select value={frequency} onChange={e => {setFrequency(+e.target.value);setResult("");}}>
      {[1,2,4,12].map(n => <option key={n}>{n}</option>)}</select></label>}
    <button onClick={run}>Calculate</button>
    <output aria-live="polite">{result}</output>
    <details><summary>Recent calculations</summary>{history.map((row,i) => <p key={i}>{row}</p>)}</details>
  </div>;
}
