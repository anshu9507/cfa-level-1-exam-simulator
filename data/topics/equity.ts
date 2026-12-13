import type { Template } from "./shared.ts";
import { fmt, pct, usd } from "./shared.ts";

export const equity: readonly Template[] = [
  {
    topic: "equity",
    slug: "gordon",
    chapter: "Equity Valuation: Concepts and Basic Tools",
    difficulty: "medium",
    create(variant) {
      const d = 2.4+variant/100;
      const g = (3+variant%4)/100;
      const r = (9+variant%3)/100;
      const next = d*(1+g);
      const price = next/(r-g);
      return {
        stem: `A mature water company has just paid a dividend of ${usd(d)} per share. Dividends are expected to grow at ${pct(g,0)} annually in perpetuity. If investors require ${pct(r,0)}, intrinsic value per share immediately after the dividend is closest to:`,
        keyRule: "Gordon growth model • V₀ = D₁ / (r − g), where D₁ = D₀(1 + g) and r > g",
        steps: [`The dividend just paid is D₀. Forecast D₁ = ${usd(d)} × ${fmt(1+g)} = ${usd(next,4)}.`,
          `The required return exceeds growth by ${pct(r-g)}. Positive spread permits use of the constant-growth model.`,
          `Divide ${usd(next,4)} by ${fmt(r-g)} to obtain ${usd(price)} per share.`],
        correct: [usd(price), "The buyer receives dividends starting next year, growing at the assumed rate."],
        wrong: [[usd(d/(r-g)), "This uses the dividend already paid as the next cash flow."],
          [usd(next/r), "This values a level perpetuity, omitting all growth after the first forecast dividend."]],
      };
    },
  },

  {
    topic: "equity",
    slug: "indexes",
    chapter: "Security Market Indexes",
    difficulty: "hard",
    create(variant) {
      const a = 90+variant;
      const b = 45+variant%7;
      const c = 24+variant%5;
      const old = (a+b+c)/3;
      const sum = a/2+b+c;
      const divisor = sum/old;
      return {
        stem: "A price-weighted index has a divisor of 3. Stock A splits two for one before trading opens. With no economic change in any stock, the new divisor needed to preserve the index level is closest to:",
        exhibit: { caption: "Prices immediately before the split", columns: ["Stock A", "Stock B", "Stock C"], rows: [[usd(a),usd(b),usd(c)]] },
        keyRule: "New divisor = sum of post-split prices / pre-split index level",
        steps: [`The closing index was (${a} + ${b} + ${c}) / 3 = ${fmt(old,4)}.`,
          `Only A changes price. The new sum is ${fmt(a/2)} + ${b} + ${c} = ${fmt(sum)}.`,
          `Set ${fmt(sum)} / divisor equal to the old index level. The divisor becomes ${fmt(divisor,4)}.`],
        correct: [fmt(divisor,4), "A smaller divisor offsets the mechanical reduction in the sum of prices."],
        wrong: [["3.0000", "Leaving the divisor unchanged would record a loss solely because of the split."],
          ["1.5000", "Halving the entire divisor assumes that every stock in the index split two for one."]],
      };
    },
  },
];
