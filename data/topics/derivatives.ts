import type { Template } from "./shared.ts";
import { fmt, pct, usd } from "./shared.ts";

export const derivatives: readonly Template[] = [
  {
    topic: "derivatives",
    slug: "put-profit",
    chapter: "Forward Commitment and Contingent Claim Features and Instruments",
    difficulty: "easy",
    create(variant) {
      const strike = 60+variant;
      const premium = 3+variant%3;
      const gap = 9+variant%6;
      const spot = strike-gap;
      return {
        stem: `A fund buys a European put on one share for ${usd(premium)} with a strike of ${usd(strike)}. At expiry the share trades at ${usd(spot)}. Ignoring financing costs, the profit on the option alone is:`,
        keyRule: "Long put profit = max(K − Sₜ, 0) − premium",
        steps: [`The strike exceeds the market price, so exercising the right to sell is profitable before costs.`,
          `The expiry payoff is ${usd(strike)} − ${usd(spot)} = ${usd(gap)}.`,
          `Deduct the premium paid. Net profit = ${usd(gap)} − ${usd(premium)} = ${usd(gap-premium)}.`],
        correct: [usd(gap-premium), "This includes the intrinsic value received and the initial cash outflow."],
        wrong: [[usd(gap), "This is the exercise payoff before the premium is deducted."],
          [usd(gap+premium), "A put buyer pays the premium. Adding it treats the expense as income."]],
      };
    },
  },

  {
    topic: "derivatives",
    slug: "carry",
    chapter: "Arbitrage, Replication, and the Cost of Carry in Pricing Derivatives",
    difficulty: "medium",
    create(variant) {
      const spot = 84+variant;
      const dividend = 1.5+0.1*(variant%5);
      const r = (4+variant%3)/100;
      const pv = dividend/Math.sqrt(1+r);
      const delivery = (spot-pv)*(1+r);
      return {
        stem: `A share trades at ${usd(spot)} and pays a single known cash dividend of ${usd(dividend)} in six months. The effective annual risk-free rate is ${pct(r,0)} for all maturities. With frictionless markets, the one-year forward delivery price is closest to:`,
        keyRule: "F₀ = [S₀ − D / (1 + r)^0.5] × (1 + r)",
        steps: [`A spot holder receives the dividend. The forward buyer does not. Its present value is ${usd(dividend)} / √${fmt(1+r)} = ${usd(pv,5)}.`,
          `Subtract that benefit from spot to obtain the prepaid forward value of ${usd(spot-pv,5)}.`,
          `Finance the prepaid amount for a year. ${usd(spot-pv,5)} × ${fmt(1+r)} ≈ ${usd(delivery)}.`],
        correct: [usd(delivery), "The price incorporates financing and the interim cash benefit accruing to the stockholder."],
        wrong: [[usd(spot*(1+r)), "This applies the no-dividend pricing formula."],
          [usd(spot*(1+r)-dividend), "Subtracting the nominal dividend at delivery ignores the six months of interest it can earn."]],
      };
    },
  },
];
