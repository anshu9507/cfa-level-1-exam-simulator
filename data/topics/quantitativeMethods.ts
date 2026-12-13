import type { Template } from "./shared.ts";
import { fmt, pct, usd } from "./shared.ts";

export const quantitativeMethods: readonly Template[] = [
  {
    topic: "quant",
    slug: "tvm",
    chapter: "Time Value of Money in Finance",
    difficulty: "medium",
    create(variant) {
      const cash = 10000 + 125 * variant;
      const rate = (6 + variant % 5) / 100;
      const count = 4 + variant % 3;
      const start = 3 + variant % 2;
      const annuity = cash * (1 - (1 + rate) ** -count) / rate;
      const pv = annuity / (1 + rate) ** (start - 1);
      return {
        stem: `A foundation must fund ${count} annual grants of ${usd(cash, 0)} each. The first is due at the end of year ${start}. Its reserve earns ${pct(rate, 0)} annually. The deposit required today is closest to:`,
        keyRule: "PV₀ = C × [1 − (1 + r)^(−N)] / r × (1 + r)^(−(first payment year − 1))",
        steps: [
          `Payments occur at the ends of years ${start} through ${start + count - 1}. The annuity value is measured at year ${start - 1}.`,
          `At that date, ${usd(cash, 0)} × [1 − ${fmt(1 + rate)}^(−${count})] / ${fmt(rate)} = ${usd(annuity)}.`,
          `Discount ${start - 1} more years to today. PV = ${usd(annuity)} / ${fmt(1 + rate)}^${start - 1} ≈ ${usd(pv)}.`,
        ],
        correct: [usd(pv), "This discounts each grant to today using its actual payment date."],
        wrong: [[usd(annuity), "This stops one period before the first payment and ignores the deferral."],
          [usd(pv / (1 + rate)), "This discounts one extra year by using the first payment date as the annuity valuation date."]],
      };
    },
  },

  {
    topic: "quant",
    slug: "returns",
    chapter: "Rates and Returns",
    difficulty: "medium",
    create(variant) {
      const a = (180 + variant) / 1000;
      const b = -(8 + variant % 9) / 100;
      const c = (11 + variant % 7) / 100;
      const growth = (1 + a) * (1 + b) * (1 + c);
      const annual = Math.cbrt(growth) - 1;
      return {
        stem: "A pension trustee reviews a fund with all distributions reinvested and no external cash flows. Its compound annual return over the three years is closest to:",
        exhibit: { caption: "Fund total returns", columns: ["Year 1", "Year 2", "Year 3"], rows: [[pct(a), pct(b), pct(c)]] },
        keyRule: "Geometric return = [(1 + R₁)(1 + R₂)(1 + R₃)]^(1/3) − 1",
        steps: [`Convert each return into a wealth factor, including the loss in year 2.`,
          `One dollar grows to ${fmt(1+a,3)} × ${fmt(1+b,3)} × ${fmt(1+c,3)} = ${fmt(growth,6)} dollars.`,
          `Take the cube root and subtract one. The annualized growth rate is ${pct(annual)}.`],
        correct: [pct(annual), "Compounding this rate for three years reproduces the ending wealth."],
        wrong: [[pct((a+b+c)/3), "The arithmetic mean ignores compounding and the effect of volatility."],
          [pct(growth-1), "This is the cumulative return across all three years, expressed as though it were annual."]],
      };
    },
  },
];
