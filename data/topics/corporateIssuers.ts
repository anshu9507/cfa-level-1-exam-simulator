import type { Template } from "./shared.ts";
import { pct, table } from "./shared.ts";

export const corporateIssuers: readonly Template[] = [
  {
    topic: "corporate-issuers",
    slug: "wacc",
    chapter: "Capital Structure",
    difficulty: "medium",
    create(variant) {
      const debt = 400 + 4*variant;
      const equity = 600 + 3*variant;
      const kd = (6 + variant%3)/100;
      const ke = (12 + variant%4)/100;
      const tax = 0.25;
      const wd = debt/(debt+equity);
      const we = 1-wd;
      const cost = wd*kd*(1-tax) + we*ke;
      return {
        stem: "A utility plans to maintain its current market-value capital structure. Interest is fully tax deductible and the firm can use the entire tax shield. Its weighted average cost of capital is closest to:",
        exhibit: table("Financing estimates", [["Debt market value ($m)", debt], ["Equity market value ($m)", equity], ["Pre-tax borrowing cost", pct(kd)], ["Cost of equity", pct(ke)], ["Marginal tax rate", pct(tax)]]),
        keyRule: "WACC = [D / (D + E)] × rD × (1 − t) + [E / (D + E)] × rE",
        steps: [`Debt weight = ${debt} / ${debt+equity} = ${pct(wd)}. Equity weight = ${pct(we)}.`,
          `The after-tax cost of debt is ${pct(kd)} × 0.75 = ${pct(kd*(1-tax))}. Equity receives no interest deduction.`,
          `Weight the two costs. Debt contributes ${pct(wd*kd*(1-tax))} and equity contributes ${pct(we*ke)}, giving ${pct(cost)} before rounding the components.`],
        correct: [pct(cost), "The financing mix is measured at market value and only interest receives a tax shield."],
        wrong: [[pct(wd*kd+we*ke), "This uses the pre-tax borrowing rate, overstating the debt contribution."],
          [pct((wd*kd+we*ke)*(1-tax)), "This incorrectly extends the interest tax shield to the cost of equity."]],
      };
    },
  },

  {
    topic: "corporate-issuers",
    slug: "liquidity",
    chapter: "Working Capital and Liquidity",
    difficulty: "easy",
    create(variant) {
      const stock = 54+variant%19;
      const collect = 32+Math.floor(variant/19);
      const pay = 27+variant%9;
      return {
        stem: "A wholesaler is negotiating a revolving credit facility. Based on its average operating cycle data, for how many days does it need to finance operations between paying suppliers and collecting from customers?",
        exhibit: table("Working capital periods", [["Days inventory outstanding", stock], ["Days sales outstanding", collect], ["Days payables outstanding", pay]]),
        keyRule: "Cash conversion cycle = days inventory + days receivables − days payables",
        steps: [`The company holds inventory for ${stock} days and waits ${collect} more days after sale to collect cash.`,
          `The operating cycle is ${stock} + ${collect} = ${stock+collect} days.`,
          `Suppliers finance the first ${pay} days. The cash funding gap is ${stock+collect} − ${pay} = ${stock+collect-pay} days.`],
        correct: [`${stock+collect-pay} days`, "Supplier credit shortens the period during which the wholesaler must supply funds."],
        wrong: [[`${stock+collect} days`, "This is the operating cycle before deducting supplier financing."],
          [`${stock+collect+pay} days`, "This treats a delay in paying suppliers as an additional funding need."]],
      };
    },
  },
];
