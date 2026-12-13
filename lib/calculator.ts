// Apply each pending operation as soon as the next operator is pressed.
export type Calc = { display: string; lhs: number | null; op: string; fresh: boolean; memory: number };
export const initialCalc: Calc = { display: "0", lhs: null, op: "", fresh: true, memory: 0 };
export const operators = ["+", "−", "×", "÷", "xʸ"];
function binary(x: number, op: string, y: number) {
  switch (op) {
    case "+": return x + y;
    case "−": return x - y;
    case "×": return x * y;
    case "÷": return x / y;
    case "xʸ": return x ** y;
    default: return y;
  }
}
export const pretty = (x: number) => Number.isFinite(x) ? String(Number(x.toPrecision(12))) : "Error";
export function calculate(state: Calc, key: string): Calc {
  if (key === "AC") return { ...initialCalc, memory: state.memory };
  if (key === "π") return { ...state, display: pretty(Math.PI), fresh: false };
  if (key === "MC") return { ...state, memory: 0 };
  if (key === "MR") return { ...state, display: pretty(state.memory), fresh: false };
  if (state.display === "Error") state = { ...initialCalc, memory: state.memory };
  const x = Number(state.display);
  if (key === "M+" || key === "M−") return { ...state, memory: state.memory + (key === "M+" ? x : -x), fresh: true };
  if (/^[0-9.]$/.test(key)) {
    const text = state.fresh || /e/i.test(state.display) ? "0" : state.display;
    if (text.length >= 16 || (key === "." && text.includes("."))) return state;
    const value = text === "0" && key !== "." ? key : text + key;
    return { ...state, display: value, fresh: false };
  }
  if (key === "⌫") {
    const part = state.display.slice(0, -1);
    return { ...state, display: !part || !Number.isFinite(Number(part)) ? "0" : part, fresh: false };
  }
  if (operators.includes(key) || key === "=") {
    if (state.fresh && state.op && key !== "=") return { ...state, op: key };
    const result = state.lhs === null ? x : binary(state.lhs, state.op, x);
    return { ...state, display: pretty(result), fresh: true, lhs: key === "=" ? null : result, op: key === "=" ? "" : key };
  }
  const unary: Record<string, (n: number) => number> = {
    "sin": Math.sin, "cos": Math.cos, "tan": Math.tan,
    "±": n => -n, "%": n => n / 100, "√": Math.sqrt, "x²": n => n*n,
    "1/x": n => 1/n, "ln": Math.log, "log": Math.log10, "eˣ": Math.exp,
  };
  const fn = unary[key];
  return fn ? { ...state, display: pretty(fn(x)), fresh: !state.op } : state;
}

export const tvmKeys = ["N", "I/Y", "PV", "PMT", "FV"] as const;
export type Field = typeof tvmKeys[number];
export type Inputs = Record<Field, string>;
export const initialInputs: Inputs = { N: "", "I/Y": "", PV: "", PMT: "0", FV: "" };

// End-of-period cash flows. Each period is one year, with annual compounding.
export function solveTVM(fields: Inputs, target: Field): number {
  const read = (f: Field) => {
    if (f === target) return 0;
    const text = fields[f].trim(), v = Number(text);
    if (!text || !Number.isFinite(v)) throw new Error(`Enter a valid ${f} value.`);
    return v;
  };
  const n = read("N");
  const rate = read("I/Y") / 100;
  const pv = read("PV");
  const pmt = read("PMT");
  const fv = read("FV");
  if ((target !== "N" && n <= 0) || rate <= -1) throw new Error("N must be positive and I/Y must exceed −100%.");
  const factors = (r: number) => {
    const diff = Math.expm1(n * Math.log1p(r));
    return { growth: 1 + diff, annuity: r === 0 ? n : diff / r };
  };
  const { growth, annuity } = factors(rate);
  let result: number;
  if (target === "PV") result = -(fv + pmt * annuity) / growth;
  else if (target === "FV") result = -(pv * growth + pmt * annuity);
  else if (target === "PMT") result = -(fv + pv * growth) / annuity;
  else if (target === "N") {
    result = rate === 0 ? -(pv + fv) / pmt :
      Math.log((pmt - fv * rate) / (pmt + pv * rate)) / Math.log1p(rate);
    if (!(result > 0)) throw new Error("No unique positive term. Check your cash flow signs.");
  } else {
    // Restrict rate solving to one change in cash-flow sign, so the root is unique.
    const signs = [pv, ...(n > 1 ? [pmt] : []), pmt + fv].filter(Boolean).map(Math.sign);
    if (n < 1 || !Number.isInteger(n) || signs.filter((v,i) => i && v !== signs[i-1]).length !== 1)
      throw new Error("For I/Y, use whole years and cash flows with one sign change.");
    const f = (r: number) => {
      if (r > 0) {
        const d = Math.exp(-n * Math.log1p(r));
        return pv + pmt * (-Math.expm1(-n * Math.log1p(r))) / r + fv * d;
      }
      const z = factors(r);
      return pv * z.growth + pmt * z.annuity + fv;
    };
    let lo = -0.999999, hi = 100;
    if (Math.sign(f(lo)) === Math.sign(f(hi))) throw new Error("No rate in the supported range. Check cash flow signs.");
    if (f(0) === 0) return 0;
    for (let i = 0; i < 100; i++) {
      const mid = (lo + hi) / 2;
      if (f(mid) === 0) return 100 * mid;
      if (Math.sign(f(mid)) === Math.sign(f(lo))) lo = mid;
      else hi = mid;
    }
    result = 50 * (lo + hi);
  }
  if (!Number.isFinite(result)) throw new Error("No finite solution. Check your inputs.");
  return result;
}

// Cash flows use equal intervals with the first amount at time zero.
export function cashFlowValue(flows: number[], rate: number) {
  if (flows.length < 2 || flows.some(x => !Number.isFinite(x)) || rate <= -1 || !Number.isFinite(rate))
    throw Error("Enter at least two cash flows and a rate above −100%.");
  return flows.reduceRight((pv, amount) => pv / (1 + rate) + amount, 0);
}

export function internalRate(flows: number[]) {
  const signs = flows.filter(Boolean).map(Math.sign);
  if (signs.filter((s, i) => i && signs[i - 1] !== s).length !== 1)
    throw Error("IRR requires exactly one change of cash flow sign.");
  let low = -0.9999, high = 100;
  const direction = Math.sign(cashFlowValue(flows,low));
  if (direction === Math.sign(cashFlowValue(flows,high))) throw Error("IRR outside the supported range.");
  for (let i = 0; i < 100; i++) {
    const mid = (low + high) / 2;
    if (Math.sign(cashFlowValue(flows,mid)) === direction) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}
