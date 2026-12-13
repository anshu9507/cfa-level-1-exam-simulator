import type { Template } from "./shared.ts";
import { fmt, pct, table } from "./shared.ts";

export const economics: readonly Template[] = [
  {
    topic: "economics",
    slug: "fx-change",
    chapter: "Capital Flows and the FX Market",
    difficulty: "medium",
    create(variant) {
      const old = 80 + variant / 10;
      const now = old + 5 + variant % 4;
      const change = old / now - 1;
      return {
        stem: `An importer observes that the rupee price of one US dollar rose from INR ${fmt(old)} to INR ${fmt(now)}. Measured in US dollars, the percentage change in the value of one rupee is closest to:`,
        keyRule: "Return on the reciprocal quote = (1 / S₁) / (1 / S₀) − 1 = S₀ / S₁ − 1",
        steps: ["The given quote measures rupees per dollar. Invert it to value one rupee in dollars.",
          `A rupee bought USD ${fmt(1/old,6)} initially and USD ${fmt(1/now,6)} at the end.`,
          `Using unrounded quotes, ${fmt(old)} / ${fmt(now)} − 1 = ${pct(change)}. The rupee depreciated.`],
        correct: [pct(change), "The return uses the initial dollar value of one rupee as the base."],
        wrong: [[pct(now/old-1), "This measures the dollar’s appreciation against the rupee."],
          [pct(1-now/old), "Reversing the sign alone ignores the different denominator in the reciprocal return."]],
      };
    },
  },

  {
    topic: "economics",
    slug: "fx-forward",
    chapter: "Exchange Rate Calculations",
    difficulty: "medium",
    create(variant) {
      const spot = 1.08 + variant/1000;
      const us = (5 + variant%3)/100;
      const eu = (2 + variant%2)/100;
      const forward = spot * (1+us)/(1+eu);
      return {
        stem: "A US importer will buy euros in one year. Borrowing and lending rates are identical in each currency. Ignoring transaction costs, the no-arbitrage one-year forward rate in US dollars per euro is closest to:",
        exhibit: table("Annual effective money market rates", [["Spot USD per EUR", fmt(spot,4)], ["USD rate", pct(us)], ["EUR rate", pct(eu)]]),
        keyRule: "F (USD per EUR) = S × (1 + rUSD) / (1 + rEUR)",
        steps: [`Buying EUR 1 today costs USD ${fmt(spot,4)}. Investing it produces EUR ${fmt(1+eu)} in a year.`,
          `Financing that purchase costs USD ${fmt(spot*(1+us),6)} at maturity.`,
          `Divide the dollar repayment by the euros available. F = ${fmt(spot,4)} × ${fmt(1+us)} / ${fmt(1+eu)} = ${fmt(forward,4)}.`],
        correct: [fmt(forward,4), "The higher dollar interest rate puts the euro at a forward premium in this quote."],
        wrong: [[fmt(spot*(1+eu)/(1+us),4), "This reverses the two interest factors for a dollar-per-euro quote."],
          [fmt(spot*(1+us),4), "This finances the dollar purchase but omits the interest earned in euros."]],
      };
    },
  },
];
