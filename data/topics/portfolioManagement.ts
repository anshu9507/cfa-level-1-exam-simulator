import type { Template } from "./shared.ts";
import { fmt, pct } from "./shared.ts";

export const portfolioManagement: readonly Template[] = [
  {
    topic: "portfolio-management",
    slug: "risk-one",
    chapter: "Portfolio Risk and Return: Part I",
    difficulty: "hard",
    create(variant) {
      const w = (60+variant%17)/100;
      const v = 1-w;
      const a = 0.20;
      const b = (10+Math.floor(variant/17))/100;
      const rho = 0.25;
      const own = (w*a)**2+(v*b)**2;
      const cross = 2*w*v*a*b*rho;
      const risk = Math.sqrt(own+cross);
      return {
        stem: "A portfolio holds two funds with a return correlation of +0.25. Based on the annualized inputs, the portfolio’s annual standard deviation is closest to:",
        exhibit: { caption: "Fund allocations", columns: ["Fund", "Weight", "Standard deviation"], rows: [["Equity",pct(w),pct(a)],["Bond",pct(v),pct(b)]] },
        keyRule: "σp = √[(w₁σ₁)² + (w₂σ₂)² + 2w₁w₂ρ₁₂σ₁σ₂]",
        steps: [`Weighted volatilities are ${fmt(w*a,4)} and ${fmt(v*b,4)}. Their squared terms sum to ${fmt(own,8)}.`,
          `Add twice the weighted covariance. 2 × ${fmt(w*a,4)} × ${fmt(v*b,4)} × 0.25 = ${fmt(cross,8)}.`,
          `Portfolio variance is ${fmt(own+cross,8)}. Taking its square root gives ${pct(risk)}.`],
        correct: [pct(risk), "This accounts for imperfect positive correlation and converts variance to volatility."],
        wrong: [[pct(Math.sqrt(own)), "Dropping both covariance terms implicitly assumes zero correlation."],
          [pct(w*a+v*b), "A weighted average of the two volatilities assumes perfect positive correlation."]],
      };
    },
  },

  {
    topic: "portfolio-management",
    slug: "risk-two",
    chapter: "Portfolio Risk and Return: Part II",
    difficulty: "medium",
    create(variant) {
      const rf = (3+variant%3)/100;
      const market = (9+variant%4)/100;
      const beta = 1.2+variant/100;
      const premium = market-rf;
      const required = rf+beta*premium;
      return {
        stem: `An analyst estimates a cyclical stock’s equity beta at ${fmt(beta)}. The expected market return is ${pct(market)} and the risk-free rate is ${pct(rf)}. Under the capital asset pricing model, the required return on the stock is closest to:`,
        keyRule: "CAPM • E(Rᵢ) = Rf + βᵢ × [E(Rm) − Rf]",
        steps: [`Subtract the risk-free rate from the expected market return. The market risk premium is ${pct(premium)}.`,
          `Scale only this premium by beta. ${fmt(beta)} × ${pct(premium)} = ${pct(beta*premium)}.`,
          `Add the risk-free return once. The required return is ${pct(required)}.`],
        correct: [pct(required), "A beta above one makes the stock’s required risk premium greater than the market premium."],
        wrong: [[pct(beta*premium), "This is the stock’s risk premium alone. It omits the base risk-free return."],
          [pct(rf+beta*market), "This uses the full market return as the premium, counting the risk-free component twice."]],
      };
    },
  },
];
