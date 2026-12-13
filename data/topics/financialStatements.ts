import type { Template } from "./shared.ts";
import { fmt, pct, table } from "./shared.ts";

export const financialStatements: readonly Template[] = [
  {
    topic: "fsa",
    slug: "dupont",
    chapter: "Financial Analysis Techniques",
    difficulty: "medium",
    create(variant) {
      const sales = 1200 + 10*variant;
      const assets = 800 + 5*variant;
      const equity = 400 + 2*variant;
      const margin = (8 + variant % 5)/100;
      const turnover = sales/assets;
      const leverage = assets/equity;
      const roe = margin * turnover * leverage;
      return {
        stem: "A credit analyst uses the three-factor DuPont model to assess a manufacturer with no preferred stock. Based on the exhibit, its return on common equity is closest to:",
        exhibit: table("Annual operating data • USD millions except margin", [
          ["Revenue", sales], ["Net profit margin", pct(margin)], ["Average assets", assets], ["Average common equity", equity]]),
        keyRule: "ROE = net profit margin × total asset turnover × equity multiplier",
        steps: [`Total asset turnover = ${sales} / ${assets} = ${fmt(turnover,4)} times.`,
          `The equity multiplier = ${assets} / ${equity} = ${fmt(leverage,4)} times.`,
          `Multiply the three factors using unrounded ratios. ROE = ${pct(margin)} × ${fmt(turnover,4)} × ${fmt(leverage,4)} ≈ ${pct(roe)}.`],
        correct: [pct(roe), "Revenue and average assets cancel, leaving net income divided by average equity."],
        wrong: [[pct(margin*turnover), "This gives return on assets by leaving out the equity multiplier."],
          [pct(margin*leverage), "This multiplies margin by leverage while implicitly assuming one turn of assets."]],
      };
    },
  },

  {
    topic: "fsa",
    slug: "inventory",
    chapter: "Analysis of Inventories",
    difficulty: "medium",
    create(variant) {
      const cogs = 530 + 3*variant;
      const begin = 24 + variant%8;
      const delta = 7 + variant%9;
      const end = begin + delta;
      return {
        stem: "A US distributor reports under LIFO. An analyst restates cost of goods sold (COGS) to FIFO for comparison with a competitor. The LIFO reserve equals FIFO inventory less LIFO inventory. Restated COGS, in USD millions, is:",
        exhibit: table("Inventory footnote • USD millions", [["LIFO COGS", cogs], ["Opening LIFO reserve", begin], ["Closing LIFO reserve", end]]),
        keyRule: "FIFO COGS = LIFO COGS − (closing LIFO reserve − opening LIFO reserve)",
        steps: [`The reserve increased by ${end} − ${begin} = ${delta} million.`,
          "FIFO increases beginning inventory by the opening reserve and ending inventory by the closing reserve. Purchases are unchanged.",
          `FIFO COGS = ${cogs} + ${begin} − ${end} = ${cogs-delta} million.`],
        correct: [String(cogs-delta), "The increase in the reserve reduces current-period FIFO expense."],
        wrong: [[String(cogs+delta), "This adds the reserve change, reversing the conversion direction."],
          [String(cogs-end), "The closing reserve adjusts a balance sheet amount. COGS requires the change over the year."]],
      };
    },
  },
];
