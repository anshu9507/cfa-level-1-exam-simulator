import type { TopicId } from "../types/exam.ts";

// Each row supplies a learning module, a case and the errors behind the two alternatives.
// Keep all inputs in the stem so each answer can be recomputed independently.
type Case = [number, string, string, number, number, string, number, string];
type Family = (n: number) => Case;
const families: Record<Exclude<TopicId,"ethics">, Family[]> = {
  quant: [
    n => [1, "A fund earns "+(12+n)+"% then loses 8% the next year. What is its annual compound return in percent?",
      "Multiply the two growth factors, take the square root and subtract one.",100*(Math.sqrt((1.12+n/100)*0.92)-1),
      (4+n)/2,"An arithmetic average ignores volatility drag.", 100*((1.12+n/100)*0.92-1),"This is the cumulative two-year return."],
    n => [7,"An iid sample of 64 monthly returns has a standard deviation of "+(12+n)+"%. Estimate the standard error of the mean in percentage points.",
      "Divide the sample deviation by the square root of 64.",(12+n)/8,12+n,"This measures dispersion of individual observations.",(12+n)/64,"Use the square root of the sample size."],
    n => [10,"A regression predicts margin in percentage points as 3 + 0.4 times turnover. At turnover of "+(2+n)+", actual margin is "+(10+n)+"%. Find the residual in percentage points.",
      "Subtract the fitted margin, including the intercept, from the observed margin.",10+n-3-0.4*(2+n),3+0.4*(2+n),"This is the fitted value.",10+n-0.4*(2+n),"This omits the intercept."],
    n => [4,"A loan recovers "+(60+n)+" in default and pays 108 otherwise. Default probability is 15%. What is the expected receipt?",
      "Weight recovery by 0.15 and full payment by 0.85, then add.",0.15*(60+n)+0.85*108,0.85*108,"This assumes zero recovery.",0.85*(60+n)+0.15*108,"The scenario weights are reversed."],
  ],
  economics: [
    n => [14,"With idle resources, no taxes or imports and a marginal propensity to consume of 0.75, government purchases rise by "+(20+n)+" million. Estimate the simple multiplier effect on GDP in millions.",
      "The expenditure multiplier is 1 divided by (1 − 0.75). Multiply purchases by four.",4*(20+n),20+n,"Only the initial effect is included.",3*(20+n),"This counts only induced consumption."],
    n => [19,"A dealer quotes "+(80+n)+" INR per USD and 1.20 USD per EUR. Ignoring spreads, how many INR buy one EUR?",
      "Cancel USD by multiplying INR/USD by USD/EUR.",(80+n)*1.2,(80+n)/1.2,"The second exchange rate is inverted.",80+n,"That is the cost of one dollar."],
    n => [12,"A competitive firm sells "+(100+n)+" units at 15 each. Average variable cost is 9 and total fixed cost is 300. What is economic profit if these include all opportunity costs?",
      "Multiply output by unit contribution of 6 and deduct fixed costs.",6*(100+n)-300,6*(100+n),"This ignores fixed cost.",15*(100+n)-300,"This ignores variable costs."],
    n => [17,"A country can produce either "+(80+2*n)+" tonnes of grain or 40 tonnes of steel with linear technology. What is the opportunity cost of one tonne of steel in grain?",
      "Divide the maximum grain output by maximum steel output.",(80+2*n)/40,40/(80+2*n),"This gives steel forgone per grain unit.",40+2*n,"The difference in outputs is not a relative cost."],
  ],
  fsa: [
    n => [28,"A firm earns "+(100+n)+" million after tax, pays 10 million in preferred dividends and 15 million in common dividends. Weighted average common shares are 30 million. Find basic EPS.",
      "Deduct preferred dividends only, then divide by weighted average common shares.",(90+n)/30,(100+n)/30,"Preferred dividends must be removed.",(75+n)/30,"Common dividends do not reduce basic EPS."],
    n => [30,"Net income is "+(150+n)+". Depreciation is 25, receivables increased by 14 and supplier payables fell by 7. With no other adjustments, what is operating cash flow?",
      "Add depreciation. Deduct the receivables increase and the payables decrease.",154+n,168+n,"Paying down suppliers uses cash.",182+n,"An increase in receivables absorbs cash."],
    n => [33,"A machine costs "+(1100+10*n)+", has a residual value of 100 and a five-year life. Find book value after two full years of straight-line depreciation.",
      "Deduct two fifths of cost less residual value from original cost.",700+6*n,660+6*n,"This depreciates the residual value.",400+4*n,"This is accumulated depreciation."],
    n => [35,"Taxable temporary differences total "+(220+n)+" and deductible differences total 50. At an enacted rate of 25%, what is the gross deferred tax liability before netting?",
      "Multiply only taxable temporary differences by 0.25.",(220+n)/4,(170+n)/4,"This offsets a deferred tax asset.",(270+n)/4,"Deductible differences generate benefits."],
  ],
  "corporate-issuers": [
    n => [23,"Inventory turns in "+(55+n)+" days. Customers pay in 38 days and suppliers are paid in 24. How many days must operations be financed?",
      "Add inventory and collection days, then deduct supplier financing.",69+n,117+n,"Supplier credit reduces the cycle.",93+n,"This is the operating cycle before supplier credit."],
    n => [24,"A project earns annual sales of "+(400+n)+" with cash costs of 200, depreciation of 60 and a tax rate of 25%. Find annual after-tax operating cash flow before reinvestment.",
      "Tax EBIT at 25% then restore noncash depreciation.",(140+n)*0.75+60,(140+n)*0.75,"This is after-tax EBIT.",(200+n)*0.75,"This omits depreciation tax savings."],
    n => [25,"A firm borrows "+(500+n)+" million at 8%. Interest is fully deductible at 30%. What is its annual interest tax shield in millions?",
      "Multiply principal by 8% then by 30%.",(500+n)*0.024,(500+n)*0.056,"This is after-tax interest cost.",(500+n)*0.08,"This is pretax interest."],
    n => [23,"Credit sales are "+(730+73*n)+" million over 365 days. Average receivables equal 100 million. Find collection days.",
      "Divide average receivables by daily credit sales.",36500/(730+73*n),(730+73*n)/100,"This is turnover in times per year.",36000/(730+73*n),"Use the stated 365-day period."],
  ],
  equity: [
    n => [46,"Next year EPS is "+(5+n)+". A firm retains 40% of earnings, earns 10% on reinvestment and has a 12% cost of equity. Find the constant-growth fair price.",
      "Growth is 40% × 10%. Divide next dividend of 60% of EPS by 12% − 4%.",(5+n)*7.5,(5+n)/0.08,"Earnings are not fully distributed.",(5+n)*5,"This assumes no growth."],
    n => [40,"An equal-weight index holds three shares returning "+(9+n)+"%, −5% and 2%. With no distributions, what is its percentage return?",
      "Give each return a one-third weight.",(6+n)/3,6+n,"A sum gives each holding a weight of one.",(16+n)/3,"One security lost value."],
    n => [43,"A retailer has sales of "+(600+n)+", variable costs of 300 and fixed operating costs of 180. Find operating leverage at this level of sales.",
      "Divide contribution margin by operating profit.",(300+n)/(120+n),(600+n)/(120+n),"Subtract variable costs in the numerator.",(120+n)/(300+n),"This reverses the ratio."],
    n => [46,"Enterprise value is "+(850+10*n)+" million, debt 200 million, cash 50 million and shares 25 million. There are no other claims. Find equity value per share.",
      "Deduct debt, add cash and divide by shares.",(700+10*n)/25,(600+10*n)/25,"Cash is an asset for shareholders.",(850+10*n)/25,"Enterprise value includes creditors' claims."],
  ],
  "fixed-income": [
    n => [52,"An option-free zero pays "+(1000+10*n)+" in three years. The annual effective yield is 6%. What price is consistent with this yield?",
      "Discount the single maturity payment by 1.06 cubed.",(1000+10*n)/1.06**3,(1000+10*n)/1.18,"This uses simple interest.",(1000+10*n)/1.06**2,"One year is missing."],
    n => [58,"A bond has modified duration "+(4+n)+" and convexity 80. Yields rise 100 bp. Estimate the percentage price change including convexity.",
      "Use −D × 0.01 + 0.5 × 80 × 0.01², then multiply by 100.",-4-n+0.4,-4-n,"This omits convexity.",-4-n-0.4,"Positive convexity adds to the estimate."],
    n => [60,"A lender has exposure of "+(500+n)+" million. Default probability is 3% and recovery is 40%. Estimate expected credit loss in millions.",
      "Loss severity is 60%. Multiply exposure by 0.03 and 0.60.",(500+n)*0.018,(500+n)*0.012,"This uses recovery in place of loss severity.",(500+n)*0.03,"This assumes zero recovery."],
    n => [53,"A 7% annual coupon bond with par 100 trades at "+(88+n)+" flat. What is its current yield in percent?",
      "Divide the annual payment of 7 by market price and express as a percent.",700/(88+n),7,"The stated coupon is based on par.",350/(88+n),"This halves annual coupon income."],
  ],
  derivatives: [
    n => [70,"A firm bought a forward at 80. With one year remaining, a matching new forward trades at "+(95+n)+". The annual effective risk-free rate is 5%. Find the long position value.",
      "Discount the difference in delivery prices for one year.",(15+n)/1.05,15+n,"Payment is deferred.",-(15+n)/1.05,"This is the short position."],
    n => [73,"An investor sells a call for 6 with strike 50. At expiry the share trades at "+(65+n)+". Ignoring financing, find the writer's profit.",
      "Subtract the intrinsic value from the premium received.",-9-n,9+n,"This is the buyer's profit.",-15-n,"This ignores the premium."],
    n => [75,"A stock can rise to "+(130+n)+" or fall to 80. A call pays the excess above 100 at expiry if positive. How many shares replicate the call alongside riskless borrowing?",
      "Divide the difference in call payoffs by the difference in stock prices.",(30+n)/(50+n),(30+n)/(130+n),"Use the stock price change across states.",(50+n)/(30+n),"This is the reciprocal hedge ratio."],
    n => [72,"A 90-day swap period uses ACT/360 on "+(20+n)+" million. A firm pays fixed 4% and receives a 6% fixing. Find its net receipt in thousands.",
      "Apply the 2% difference for one quarter and convert millions to thousands.",5*(20+n),20*(20+n),"This is a full year.",-5*(20+n),"This is the fixed receiver's result."],
  ],
  alternatives: [
    n => [77,"A fund has paid-in capital of 100, distributions of "+(75+n)+" and residual value of 60. What is its TVPI multiple?",
      "Divide distributions plus residual value by paid-in capital.",(135+n)/100,(75+n)/100,"This is DPI.",0.60,"This is RVPI."],
    n => [79,"A building is worth "+(800+n)+" thousand with mortgage debt of 450 thousand. Find its loan-to-value percentage.",
      "Divide the outstanding mortgage by property value and multiply by 100.",45000/(800+n),100-45000/(800+n),"This is the owner's equity percentage.",100*(800+n)/450,"This reverses loan and value."],
    n => [77,"A hedge fund starts at its high-water mark of 100 and ends at "+(115+n)+" before fees. It charges 20% on gains above a hard hurdle of 5%, without catch-up or management fees. Find its incentive fee.",
      "Subtract 105 from ending assets before applying 20%.",(10+n)/5,(15+n)/5,"This includes the hurdle.",10+n,"This is the fee base."],
    n => [78,"A buyout has exit enterprise value "+(600+10*n)+" and net debt 150. Entry equity was 200. With no distributions, find the equity multiple.",
      "Subtract remaining net debt from exit enterprise value and divide by invested equity.",(450+10*n)/200,(600+10*n)/200,"Debt belongs to lenders.",(250+10*n)/200,"Subtracting initial equity measures the gain multiple."],
  ],
  "portfolio-management": [
    n => [84,"A portfolio earns "+(11+n)+"% with beta 1.2. The market earns 9% and cash earns 4%. Find Jensen alpha in percentage points.",
      "Deduct the CAPM benchmark of 4 + 1.2 × (9 − 4) from realized return.",1+n,2+n,"This ignores beta.",7+n,"This only deducts the risk-free rate."],
    n => [83,"An investor targets "+(7+n/10)+"% expected return. Cash earns 3% and a risky portfolio earns 11%. What percentage belongs in the risky asset?",
      "Divide target excess return by the risky asset's 8-point excess return and multiply by 100.",(4+n/10)*12.5,100*(7+n/10)/11,"Cash also earns a return.",(7+n/10)*12.5,"Deduct cash yield from the target."],
    n => [84,"A fund holds "+(30+n)+"% in a share with beta 1.5 and the remainder in a share with beta 0.5. Find portfolio beta.",
      "Use the two investment weights. The blended beta is 0.5 plus the weight in the higher-beta share.",0.5+(30+n)/100,1,"This assumes equal weights.",1.5*(30+n)/100,"The second security has nonzero beta."],
    n => [88,"The five worst losses in 100 equally weighted scenarios are "+(60+n)+", 40, 30, 20 and 10. Find 95% expected shortfall using the worst five outcomes.",
      "Average the five tail losses.",(160+n)/5,60+n,"This is only the largest loss.",10,"This is only the smallest loss in the tail."],
  ],
};

export function numericalCase(topic: Exclude<TopicId,"ethics">, family: number, form: number) {
  return families[topic][family](form);
}

// Each situation includes two possible decisions and the reason for the preferred one.
const decisions: [number, string, string, string, string][] = [
  [91,"A regulator requires seven years of records and the employer requires ten","retains records for ten years","destroys all records after seven years despite the firm rule","The longer applicable requirement controls."],
  [91,"An issuer offers a luxury trip in exchange for coverage","declines the trip","accepts the trip for promising a favorable rating","An inducement threatens independence."],
  [91,"An analyst uses a competitor's original model with permission to quote it","attributes the model to its creator","presents the model as original work","Permission does not justify claiming authorship."],
  [93,"A trader is told privately of a material pending merger","stops trading until public dissemination","buys shares before the announcement","Material private news cannot be used for trading."],
  [91,"A manager wants a thinly traded stock to appear liquid","rejects a plan to stage trades","arranges fictitious trades to inflate volume","False market signals distort market integrity."],
  [93,"A broker offers expensive gifts for directing client trades","refuses and selects brokers for execution quality","routes orders to the gift provider despite worse execution","Client interests take priority over personal rewards."],
  [93,"A research desk downgrades a stock","distributes the change fairly to eligible clients","tips a relative before releasing the report","Do not favor selected recipients."],
  [91,"A retiree needs the entire account for tuition next month","assesses liquidity before selecting investments","locks the balance in a ten-year illiquid fund without review","Suitability depends on client constraints."],
  [91,"A former client's neighbor requests private holdings without authorization or legal grounds","declines to share the information","provides the complete account statement","Confidentiality survives the relationship."],
  [93,"A manager leaves a firm without authorization to take files","returns confidential client files","copies the customer database for a new firm","Employer records must be protected."],
  [93,"A client offers a bonus that conflicts with an employment agreement","obtains written consent from all relevant parties before accepting","accepts privately without consent","Conflicting compensation requires prior written consent."],
  [93,"A supervisor finds credible evidence of employee misconduct","investigates promptly and restricts suspect activity","ignores the warning because the employee is profitable","Supervisors must respond to red flags."],
  [93,"A valuation depends on a new vendor's forecast","examines assumptions and reliability before use","uses an unverified anonymous forecast as the sole basis","Research requires a reasonable basis."],
  [91,"A report projects earnings next year","identifies the projection as an estimate","claims the estimate is a verified fact","Distinguish opinions from facts."],
  [93,"A report relies on proprietary survey results","retains the underlying survey documentation","destroys the sole supporting evidence immediately","Keep evidence supporting recommendations."],
  [91,"An analyst owns a large stake in a recommended company","prominently discloses the holding and manages the conflict","conceals the beneficial interest from clients","Material conflicts require clear disclosure if retained."],
  [93,"A manager intends to trade the same stock as clients","executes eligible client orders before personal orders","trades personally ahead of pending client orders","Client trades have priority."],
  [93,"An adviser receives a recurring referral commission","discloses its nature and estimated value before engagement","hides the payment from prospects","Clients must be able to evaluate referral incentives."],
  [90,"A candidate has just completed an exam","discusses general study habits only","posts confidential test questions online","Specific exam content remains confidential."],
  [90,"A charterholder advertises advisory services","accurately describes the qualification","promises superior returns solely because of the charter","A credential cannot guarantee investment performance."],
  [92,"A firm advertises GIPS compliance","assesses compliance for the entire defined firm","claims compliance solely for its best account","Compliance applies to the defined firm."],
  [92,"A manager presents a composite track record","includes all qualifying discretionary fee-paying portfolios","excludes qualifying portfolios because they underperformed","Selection by results introduces bias."],
  [92,"A firm has obtained independent GIPS verification","describes verification as firm-wide","claims verification guarantees an individual portfolio return","Verification is not a guarantee of a specific result."],
  [92,"A firm calculates gross-of-fees performance","deducts trading expenses before reporting gross performance","adds back actual trading expenses to inflate gross performance","Gross performance still reflects transaction costs."],
  [89,"A distributor offers a larger commission for a costly product","evaluates net benefits for the client","chooses an unsuitable product solely for the higher commission","Personal incentives can bias advice."],
  [89,"An analyst is assigned an unfamiliar complex instrument","obtains the necessary training before advising","issues advice while knowingly unable to evaluate the risks","Competence matters when responsibilities change."],
  [89,"A salesperson notices an illegal fee in customer accounts","escalates the issue and dissociates from the conduct","knowingly continues charging the illegal fee","Pressure from colleagues cannot excuse participation."],
  [90,"An analyst discovers a material error after sending a report","promptly issues a correction to recipients","conceals the error to avoid embarrassment","Correct material misstatements promptly."],
  [90,"A senior analyst is pressured to meet a revenue target","keeps the recommendation grounded in research","changes the rating solely to secure banking fees","Commercial pressure must not override objectivity."],
  [89,"A fiduciary evaluates a complicated investment for a novice","explains material risks in accessible language","intentionally hides the possibility of losses","Information advantages must not be used to mislead."],
];

export function ethicsCase(form: number, position: number) {
  const first = decisions[position];
  const second = decisions[(position + 1 + form) % decisions.length];
  const mask = (position * 7 + form * 3 + Math.floor(position / 4)) % 4;
  function describe(row: typeof first, correct: boolean) {
    return row[1] + ". The professional " + (correct ? row[2] : row[3]) + ".";
  }
  const stem = "Case I. " + describe(first, !!(mask & 1)) + " Case II. " +
    describe(second, !!(mask & 2)) + " Which decisions are appropriate under the stated circumstances?";
  const labels = ["Neither decision", "I only", "II only", "Both decisions"];
  const reasons = [first[4], second[4]];
  function option(value: number) {
    const mismatch = value ^ mask;
    return [labels[value], mismatch === 0 ? reasons.join(" ") :
      (mismatch & 1 ? "Revisit I. " + reasons[0] : "Revisit II. " + reasons[1])] as const;
  }
  return { number: first[0], stem, reasons, choices: [option(mask), option(mask ^ (1 + (form + position) % 3)), option(mask ^ (1 + (form + position + 1) % 3))] };
}
