import { type Template, type Answer, usd, pct, fmt } from "./topics/shared.ts";

function problem(stem: string, keyRule: string, calculation: string,
  correct: Answer, first: Answer, second: Answer) {
  return { stem, keyRule, steps: [calculation, correct[1]] as [string, string], correct, wrong: [first, second] as [Answer, Answer] };
}

export const extension: Template[] = [
  {
    topic: "ethics", slug: "referrals", chapter: "Disclosure of Referral Fees", difficulty: "medium",
    create(n) {
      const amount = usd(250 + 15 * n, 0);
      return problem(
        `An investment adviser receives ${amount} for each new account referred to a custodian. Before a prospective client agrees to the advisory service, what does Standard VI(C) require the adviser to do?`,
        "Referral fees require disclosure of the nature and estimated value of the benefit.",
        "The custodian pays the adviser for directing business, creating an incentive that can influence the recommendation.",
        [`Disclose the arrangement and the ${amount} fee to the prospect before agreement.`, "The prospect needs both the incentive and its value to evaluate the recommendation."],
        ["Tell only the employer.", "Employer disclosure alone leaves the prospective client uninformed."],
        ["Wait for the first account statement.", "The client would already have committed to the service."]);
    }
  },
  {
    topic: "quant", slug: "bayes", chapter: "Conditional Probability and Bayes’ Formula", difficulty: "medium",
    create(n) {
      const defaults = 30 + n;
      return problem(
        `Of 1,000 issuers, ${defaults} defaulted. Every defaulter and 100 surviving issuers had received a warning. What was the probability of default given a warning?`,
        "P(default | warning) = joint count / warned count",
        `There were ${defaults + 100} warnings, including ${defaults} defaults.`,
        [pct(defaults / (defaults + 100)), "Divide defaults among warned firms by all warned firms."],
        [pct(defaults / 1000), "This uses the entire issuer pool as the denominator."],
        ["100%", "This reverses the condition and measures warnings given default."]);
    }
  },
  {
    topic: "economics", slug: "real-gdp", chapter: "Measuring Economic Growth", difficulty: "medium",
    create(n) {
      const nominal = 0.06 + n / 1000;
      return problem(
        `Nominal GDP increased ${pct(nominal)} while the GDP deflator rose 3%. Real GDP growth was closest to which rate?`,
        "1 + real growth = (1 + nominal growth) / (1 + price growth)",
        `Divide ${fmt(1 + nominal, 3)} by 1.03 to remove the price effect.`,
        [pct((1 + nominal) / 1.03 - 1), "Subtract one from the real output growth factor."],
        [pct(nominal), "Nominal growth includes inflation."],
        [pct(nominal + 0.03), "Adding inflation double counts the rise in prices."]);
    }
  },
  {
    topic: "fsa", slug: "quick-ratio", chapter: "Liquidity Ratios", difficulty: "easy",
    create(n) {
      const cash = 20 + n;
      return problem(
        `A retailer has cash of ${cash}, receivables of 45, inventory of 60 and current liabilities of 50, all in millions. It has no other current assets. What is its quick ratio?`,
        "Quick ratio = (cash + marketable securities + receivables) / current liabilities",
        `Exclude inventory. Quick assets total ${cash + 45} million.`,
        [fmt((cash + 45) / 50), "Divide quick assets by 50 million in current liabilities."],
        [fmt((cash + 105) / 50), "Including inventory gives the current ratio."],
        [fmt(cash / 50), "The cash ratio excludes receivables."]);
    }
  },
  {
    topic: "corporate-issuers", slug: "npv", chapter: "Capital Investment Decisions", difficulty: "easy",
    create(n) {
      const inflow = 1250 + 11 * n;
      return problem(
        `A project costs $1,000 today and pays ${usd(inflow)} in one year with no other cash flows. The required return is 10%. What is its NPV?`,
        "NPV = future proceeds / (1 + required return) − initial investment",
        `The present value of proceeds is ${usd(inflow / 1.1)}.`,
        [usd(inflow / 1.1 - 1000), "Deduct the initial cost from discounted proceeds."],
        [usd(inflow - 1000), "This ignores the time value of money."],
        [usd(inflow / 1.1), "This leaves out the initial investment."]);
    }
  },
  {
    topic: "equity", slug: "rights", chapter: "Rights Offerings", difficulty: "medium",
    create(n) {
      const price = 40 + n;
      return problem(
        `Shares trade at ${usd(price)} cum-rights. Holders can buy one new share for $25 per four existing shares. Assuming full subscription, what is the theoretical ex-rights price?`,
        "Ex-rights price = combined value / post-issue shares",
        `Four old shares plus the subscription cash are worth ${usd(4 * price + 25)}.`,
        [usd((4 * price + 25) / 5), "Divide by the five shares outstanding after subscription."],
        [usd((price + 25) / 2), "This assumes one new share for every old share."],
        [usd(price), "This ignores issuance at a discount."]);
    }
  },
  {
    topic: "fixed-income", slug: "accrual", chapter: "Accrued Interest and Full Price", difficulty: "easy",
    create(n) {
      const clean = 94 + n / 10;
      return problem(
        `A 6% semiannual coupon bond has a clean price of ${fmt(clean)} per 100 par. Settlement is 60 days into a 180-day coupon period. What is its full price?`,
        "Full price = clean price + accrued interest",
        "The semiannual payment is 3. Interest accrued is 3 × 60 / 180 = 1.",
        [fmt(clean + 1), "Add one unit of accrued interest to the clean price."],
        [fmt(clean + 2), "This applies the fraction to the annual coupon."],
        [fmt(clean - 1), "Subtracting accrued interest converts a full quote to a clean quote."]);
    }
  },
  {
    topic: "derivatives", slug: "parity", chapter: "European Put–Call Parity", difficulty: "easy",
    create(n) {
      const spot = 101 + n / 10;
      return problem(
        `A non-dividend stock trades at ${usd(spot)}. A one-year European call with strike $105 costs $12. The effective annual risk-free rate is 5%. What is the matching put worth?`,
        "Put = call + present value of strike − spot",
        "Discount $105 by 1.05 to get $100.",
        [usd(12 + 100 - spot), "Add the discounted strike to the call and subtract the stock price."],
        [usd(12 + 105 - spot), "Discount the strike because it is payable at expiration."],
        [usd(spot - 100), "This measures the prepaid forward advantage over the discounted strike, omitting the call premium."]);
    }
  },
  {
    topic: "alternatives", slug: "property", chapter: "Direct Capitalization of Real Estate", difficulty: "easy",
    create(n) {
      const rent = 120000 + 1200 * n;
      return problem(
        `A fully occupied property generates annual rent of ${usd(rent,0)} and operating expenses of $30,000. Interest costs are $12,000. At a 6% capitalization rate, what is the indicated property value?`,
        "Property value = net operating income / capitalization rate",
        `Before financing, annual NOI equals ${usd(rent - 30000,0)}.`,
        [usd((rent - 30000) / 0.06,0), "Divide unlevered NOI by 0.06."],
        [usd(rent / 0.06,0), "Gross rent ignores operating expenses."],
        [usd((rent - 42000) / 0.06,0), "Interest is a financing expense and does not reduce property NOI."]);
    }
  },
  {
    topic: "portfolio-management", slug: "sharpe", chapter: "Risk-Adjusted Performance", difficulty: "easy",
    create(n) {
      const ret = 0.09 + n / 1000;
      return problem(
        `A fund earned ${pct(ret)} with annual volatility of 15% and beta of 1.2. The annual risk-free rate was 3%. What was its Sharpe ratio?`,
        "Sharpe ratio = excess return / standard deviation",
        `The excess return was ${pct(ret - 0.03)}.`,
        [fmt((ret - 0.03) / 0.15), "Divide excess return by 15% total volatility."],
        [fmt(ret / 0.15), "This fails to subtract the risk-free rate."],
        [fmt((ret - 0.03) / 1.2), "Scaling by beta gives the Treynor measure."]);
    }
  }
];
