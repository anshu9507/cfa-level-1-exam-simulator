import type { Template } from "./shared.ts";
import { fmt, pct, table } from "./shared.ts";

export const alternatives: readonly Template[] = [
  {
    topic: "alternatives",
    slug: "fees",
    chapter: "Alternative Investment Performance and Returns",
    difficulty: "hard",
    create(variant) {
      const capital = 100+variant;
      const gross = (14+variant%6)/100;
      const hurdle = (5+variant%3)/100;
      const mgmt = 0.02;
      const charge = capital*(gross-mgmt-hurdle)*0.2;
      return {
        stem: "A private fund charges its management fee on opening assets. Its incentive fee applies only to the gain above a hard hurdle after the management fee. There is no catch-up, high-water mark or external cash flow. The incentive fee alone, in USD millions, is closest to:",
        exhibit: table("Annual fund terms", [["Opening NAV ($m)", capital], ["Gross return", pct(gross)], ["Management fee", "2%"], ["Hard hurdle on opening NAV", pct(hurdle)], ["Incentive fee rate", "20%"]]),
        keyRule: "Incentive fee = 20% × max[0, opening NAV × (gross return − management rate − hurdle)]",
        steps: [`Gross profit is ${fmt(capital*gross)} million. Subtract the management fee of ${fmt(capital*mgmt)} million.`,
          `The hard hurdle protects ${fmt(capital*hurdle)} million. Eligible profit is ${fmt(capital*(gross-mgmt-hurdle))} million.`,
          `The manager earns 20% of that excess, or ${fmt(charge,3)} million.`],
        correct: [fmt(charge,3), "Both the management fee and the hurdle reduce the incentive base."],
        wrong: [[fmt(capital*(gross-hurdle)*0.2,3), "This applies the hurdle before accounting for the management fee and never subtracts that fee."],
          [fmt(capital*(gross-mgmt)*0.2,3), "This charges on all profit after management fees once the hurdle is cleared, as with a soft hurdle."]],
      };
    },
  },

  {
    topic: "alternatives",
    slug: "real-estate",
    chapter: "Real Estate and Infrastructure",
    difficulty: "medium",
    create(variant) {
      const rent = 1800+10*variant;
      const vacancy = 0.05*rent;
      const expenses = 450+variant;
      const debt = 300+variant%15;
      const cap = (6+variant%3)/100;
      const noi = rent-vacancy-expenses;
      return {
        stem: "An investor estimates the unlevered value of a leased office building by direct capitalization. Assume no other income or operating costs. The property value in USD millions is closest to:",
        exhibit: table("Stabilized next-year estimates • USD thousands except cap rate", [
          ["Potential gross rent", rent], ["Vacancy and collection loss", fmt(vacancy,1)], ["Operating expenses", expenses], ["Mortgage debt service", debt], ["Capitalization rate", pct(cap)]]),
        keyRule: "Value = forward net operating income / capitalization rate",
        steps: [`Effective gross income = ${rent} − ${fmt(vacancy,1)} = ${fmt(rent-vacancy,1)} thousand.`,
          `Subtract operating expenses of ${expenses} thousand. NOI is ${fmt(noi,1)} thousand before financing costs.`,
          `Divide by ${fmt(cap)} and convert thousands to millions. Value = ${fmt(noi/cap/1000,3)} million.`],
        correct: [fmt(noi/cap/1000,3), "The capitalization rate applies to the property’s income before debt service."],
        wrong: [[fmt((noi-debt)/cap/1000,3), "This subtracts the owner’s financing payments before valuing the underlying asset."],
          [fmt((rent-expenses)/cap/1000,3), "This uses potential rent without allowing for empty space or uncollectible amounts."]],
      };
    },
  },
];
