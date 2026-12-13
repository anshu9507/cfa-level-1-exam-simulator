import { ethics } from "./ethics.ts";
import { quantitativeMethods } from "./quantitativeMethods.ts";
import { economics } from "./economics.ts";
import { financialStatements } from "./financialStatements.ts";
import { corporateIssuers } from "./corporateIssuers.ts";
import { equity } from "./equity.ts";
import { fixedIncome } from "./fixedIncome.ts";
import { derivatives } from "./derivatives.ts";
import { alternatives } from "./alternatives.ts";
import { portfolioManagement } from "./portfolioManagement.ts";

// Existing attempts depend on this order for stable option shuffling.
export const templates = [
  ...ethics,
  ...quantitativeMethods,
  ...economics,
  ...financialStatements,
  ...corporateIssuers,
  ...equity,
  ...fixedIncome,
  ...derivatives,
  ...alternatives,
  ...portfolioManagement,
];
