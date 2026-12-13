// Each row pairs a concept with its distinguishing property or a concrete example.
// Keep rows in order. Practice progress uses module and concept positions.
export const studyNotes = `
#quant
Rates and returns
Holding period return|a $100 share pays $3 and ends at $105, earning 8%
Geometric mean|the constant compound rate reproducing ending wealth
Arithmetic mean|the sum of periodic returns divided by their count
Money-weighted return|the discount rate equating dated investor flows to zero NPV
Time-weighted return|linking subperiod returns split at external flows
Real return|growth in purchasing power after inflation
Risk premium|extra required return above a risk-free rate
Continuous return|the natural log of the gross return factor

Time value of money
Present value|discounting a future payment to today
Future value|compounding a deposit to its terminal date
Ordinary annuity|equal payments at each period end for ten years
Annuity due|equal payments at each period start for ten years
Level perpetuity|a fixed annual payment continuing forever
Growing perpetuity|payments rising forever at a constant rate below the discount rate
Discount factor|today's price of one riskless dollar payable in a specified future year
Effective annual rate|the actual one-year growth rate including intra-year compounding

Return statistics
Median|the middle ordered value in an odd sample
Mode|the most frequent observation
Sample variance|the sum of squared deviations from the sample mean divided by n minus one
Standard deviation|the square root of variance
Negative skew|a distribution with an unusually long left tail
Excess kurtosis|kurtosis measured relative to three
Coefficient of variation|standard deviation per unit of positive mean
Interquartile range|the 75th percentile minus the 25th

Probability trees and expectations
Joint probability|the likelihood that both events occur
Conditional probability|default likelihood given a downgrade
Mutual exclusivity|positive-probability outcomes that cannot occur together
Independence|learning one outcome leaves the probability of the other unchanged
Total probability rule|summing scenario probabilities times conditional default rates
Bayes rule|revising the likelihood of a recession after a signal using prior odds and likelihoods
Expected value|the probability-weighted average payoff
Complement|the event that a specified outcome fails to occur

Portfolio mathematics
Covariance|average cross-product of deviations in a population
Correlation|covariance scaled by both standard deviations
Perfect negative correlation|a standardized return always equal to the negative of another
Zero correlation|absence of linear association despite possible nonlinear dependence
Portfolio expected return|the sum of asset weights times expected returns
Safety-first ratio|expected return above a minimum threshold divided by volatility
Shortfall risk|the chance of falling below a required return
Portfolio variance|the quadratic form of asset weights and the covariance matrix

Simulation methods
Monte Carlo|drawing paths from an assumed probability model
Historical simulation|replaying actual past market shocks in their original sample
Bootstrap|resampling observed values with replacement
Lognormal price|a positive price whose logarithm is normal
Normal distribution|a symmetric bell curve fully specified by mean and variance
Random seed|an initialization setting that reproduces pseudorandom draws
Model risk|misleading results because an assumed distribution omits crashes
Sampling noise|differences between estimates from independent random runs

Estimation and inference
Simple random sampling|all possible equal-sized subsets have equal selection chances
Stratified sampling|randomly selecting bonds within every rating group
Cluster sampling|randomly choosing branches and surveying everyone in selected branches
Convenience sampling|interviewing only readily available clients
Standard error|standard deviation of an estimator across samples
Consistency|convergence in probability to the true parameter as sample size grows
Unbiasedness|an estimator whose expectation equals the parameter
Central limit theorem|approximate normality of large iid sample means with finite variance

Hypothesis testing
Null hypothesis|the baseline claim tested for possible rejection
Alternative hypothesis|the competing claim supported by rejection
Type I error|rejecting a true baseline claim
Type II error|failing to reject a false baseline claim
Power|the probability of rejecting a false null
Significance level|the preset bound on false rejection probability
P-value|the smallest significance level permitting rejection for these data
Two-sided test|extreme values in either tail count against the null

Tests of independence
Pearson coefficient|linear association calculated on raw numerical values
Spearman coefficient|correlation computed on ranks
Contingency table|a grid of counts by two categorical attributes
Expected cell count|row total times column total divided by sample size under independence
Chi-square statistic|the sum of squared cell deviations divided by expected counts
Contingency degrees of freedom|the product of rows minus one and columns minus one
Monotonic relationship|one variable always rises as another rises but at changing slopes
Tied ranks|identical observations assigned their average position

Simple linear regression
Intercept|the fitted response when the predictor is zero
Slope|the change in fitted response per unit of predictor
Residual|observed response minus fitted response
R-squared|fraction of sample variation explained with an intercept
Heteroskedasticity|error variance changing with the predictor
Serial correlation|successive errors moving together over time
Least squares|fitting coefficients by minimizing squared residuals
Prediction interval|a range accounting for uncertainty in a new individual observation

Big data techniques
Supervised learning|training with known target labels
Unsupervised learning|finding structure without target labels
Classification|predicting default or survival as categories
Regression task|predicting a continuous sales figure
Clustering|grouping unlabeled firms by similarity
Overfitting|excellent training scores and poor generalization from learning noise
Holdout test set|untouched observations used for final model evaluation
Text mining|extracting sentiment signals from transcripts

#economics
Firms and market structure
Perfect competition|many price takers selling identical products with free entry
Monopoly|a sole seller protected by entry barriers
Oligopoly|a few firms anticipating rivals' responses
Monopolistic competition|many differentiated sellers with low entry barriers
Marginal revenue|extra revenue from the next unit
Marginal cost|extra cost of the next unit
Economies of scale|falling long-run average cost as output grows
Short-run shutdown|a competitive price below minimum average variable cost

Business cycles
Expansion|rising output between a trough and peak
Contraction|falling activity between a peak and trough
Peak|the turning point before activity declines
Trough|the turning point before activity recovers
Leading indicator|new orders turning before aggregate production
Lagging indicator|a series typically changing direction after overall activity
Positive output gap|actual GDP exceeding sustainable potential
Inventory overhang|unplanned stock accumulation following weak sales

Fiscal policy
Expansionary fiscal action|a discretionary tax cut with spending unchanged
Contractionary fiscal action|a discretionary spending cut with taxes unchanged
Automatic stabilizer|benefit payments rising in recession without new legislation
Crowding out|government borrowing raises yields and displaces private spending
Fiscal multiplier|the output change per dollar of additional government purchases
Primary balance|revenue less spending excluding interest expense
Structural balance|the estimated budget balance at potential output
Recognition lag|the delay before policymakers identify a downturn

Monetary policy
Policy tightening|a central bank raising its target rate to restrain demand
Open market purchase|a central bank buying securities to inject reserves
Reserve requirement|the minimum fraction of specified liabilities held as reserves
Inflation targeting|a published price growth objective guiding decisions
Quantitative easing|large-scale purchases of longer-term assets near the rate floor
Forward guidance|communication about the likely future path of policy
Transmission mechanism|the channels linking rate decisions to spending and prices
Liquidity trap|extra money balances being hoarded near the rate floor

Geopolitics
Bilateralism|two states negotiating directly with each other
Multilateralism|several countries coordinating under shared rules
Autarky|a state pursuing economic self-sufficiency
Sanctions|restrictions imposed to pressure another government
Event risk|a scheduled election with an uncertain policy outcome
Exogenous shock|an unexpected border closure originating outside the market
Scenario analysis|comparing outcomes under several plausible political futures
Supply chain diversification|sourcing inputs across regions to reduce single-country exposure

International trade
Absolute advantage|producing more with the same resources
Comparative advantage|producing at lower opportunity cost
Tariff|a tax on imported steel
Quota|a ceiling on imported units
Export subsidy|a government payment per unit shipped abroad
Free trade area|internal tariff removal with separate external tariffs
Customs union|internal free trade plus a common external tariff without free factor movement
Common market|a customs union with free movement of labor and capital

Capital flows and currency markets
Spot trade|exchanging currencies for standard near-term settlement
Outright forward|locking a currency exchange today for delivery in six months
FX swap|simultaneously buying spot and selling the same currency forward
Current account|the balance including goods, services and primary and secondary income
Direct investment|buying a controlling stake in an overseas factory
Portfolio flow|a passive purchase of foreign listed bonds
Capital control|a statutory restriction on moving funds abroad
Currency peg|defending a target value against another currency

Exchange rate calculations
Base currency|the currency represented by one unit in a quote
Price currency|the units paid for one unit of base
Bid|the dealer's buying rate for base
Ask|the dealer's selling rate for base
Cross rate|a bilateral quote inferred through a third currency
Forward points|the scaled difference between forward and spot quotes
Covered parity|the no-arbitrage link between forward rates and two interest rates
Triangular arbitrage|a profitable currency round trip through three inconsistent quotes

#corporate-issuers
Business forms and ownership
Sole proprietorship|one owner with no legal separation from business debts
General partnership|co-owners sharing management and unlimited liability
Limited partner|a passive partnership investor whose loss is normally capped at capital committed
Corporation|a separate legal person with shareholders and perpetual succession
Public listing|shares admitted to exchange trading
Private placement|selling securities directly to a restricted investor group
Concentrated ownership|one family controlling most voting shares
Dual class structure|two share classes with unequal votes per share

Stakeholders
Common shareholders|residual claimants after all senior claims
Lenders|providers of funds expecting contractual debt service
Suppliers|vendors concerned with payment of trade invoices
Employees|workers concerned with wages and job continuity
Customers|buyers relying on warranties and product quality
Regulators|public bodies enforcing industry rules
Local communities|residents affected by factory emissions
Board members|elected directors overseeing executive decisions

Corporate governance
Agency conflict|executives spending shareholder funds on personal perks
Principal-principal conflict|a controlling owner extracting value from minority shareholders
Independent director|a board member with no material business ties to management
Audit committee|board oversight of financial reports and external auditors
Compensation committee|board oversight of executive incentives
Proxy voting|authorizing another person to vote shares
Cumulative voting|pooling votes across board seats to support one nominee
Poison pill|a defensive rights plan diluting a hostile acquirer

Working capital and liquidity
Cash conversion cycle|inventory days plus collection days less payable days
Collection period|average receivables divided by daily credit sales
Payables period|average trade payables divided by daily credit purchases
Inventory days|average stock divided by daily cost of sales
Factoring|selling receivables to obtain cash
Trade credit|supplier financing through deferred invoice payment
Net working capital|current assets less current liabilities
Liquidity drag|late customer payments delaying cash inflows

Capital investment and allocation
Net present value|discounted incremental inflows less discounted outflows
Internal rate of return|the rate setting project NPV to zero
Sunk cost|a nonrecoverable study fee already paid
Opportunity cost|rent forgone by using owned land
Cannibalization|new product sales reducing existing product cash flows
Expansion option|the right to add capacity after demand becomes clear
Abandonment option|the right to exit early for salvage proceeds
Mutually exclusive projects|choosing either of two competing uses of the same site

Capital structure
Cost of equity|the return required by common shareholders
After-tax cost of debt|borrowing yield times one minus the marginal tax rate with usable deductions
WACC|the market-weighted average of component financing costs after applicable tax effects
Tax shield|cash taxes saved by deductible interest
Financial distress cost|value lost through bankruptcy proceedings and customer departures
Pecking order|a financing preference for internal funds then debt then equity
Trade-off theory|balancing interest tax benefits against expected distress costs
Target leverage|the long-term debt mix management intends to maintain

Business models
Subscription|recurring fees for continued access
Freemium|a basic service at zero price with paid upgrades
Marketplace|matching outside sellers with buyers for a commission
Franchising|operators licensing a brand and operating system for royalties
Razor and blades|low-margin hardware driving profitable consumable sales
Direct to consumer|a manufacturer selling to households without retailers
Network effect|service value increasing as more users join
Switching cost|the expense of migrating data to another vendor

#fsa
Financial statement analysis
Balance sheet|a snapshot of resources and claims at a date
Income statement|period revenue and expenses culminating in profit
Cash flow statement|cash movements by operating, investing and financing activity
Equity statement|a reconciliation of opening and closing owners' balances
Notes|details of accounting policies and contractual commitments
Management commentary|executives discussing trends and future uncertainties
Audit opinion|independent assurance on fair presentation
Interim report|financial updates covering less than a fiscal year

Income statements
Gross profit|sales less cost of goods sold
Operating margin|operating profit divided by revenue
Basic EPS|earnings available to ordinary holders divided by weighted average ordinary shares
Diluted EPS|per-share earnings reflecting dilutive potential shares
Unearned revenue|a customer advance before service delivery
Discontinued operation|a disposed major business line shown separately after tax
Expense recognition|charging a consumed benefit against current income
Other comprehensive income|specified gains bypassing current net income but affecting comprehensive income

Balance sheets
Current asset|inventory expected to sell in the normal operating cycle
Noncurrent liability|a bullet borrowing due in ten years with no early repayment right
Goodwill|residual premium over identifiable net assets in a full acquisition
Retained earnings|accumulated earnings retained after distributions and adjustments
Treasury shares|repurchased own stock held as a deduction from equity
Common-size asset weight|a balance sheet asset divided by total assets
Net book value of equipment|equipment cost less accumulated depreciation and impairment
Accounting equity|the residual after deducting all liabilities from assets

Cash flow classification
Operating inflow|cash collected from merchandise customers
Operating outflow|cash wages paid to sales staff
Investing inflow|proceeds from sale of a factory by a manufacturer
Investing outflow|cash paid to acquire production machinery
Financing inflow|cash received from issuing common stock
Financing outflow|principal repaid on a term loan
Noncash transaction|equipment acquired solely by issuing shares
Indirect method|reconciling profit to operating cash through accrual adjustments

Cash flow analysis
FCFF|after-tax operating profit plus noncash charges less reinvestment
FCFE|operating cash less capex plus net borrowing when interest paid is operating
Cash flow margin|cash from operations divided by revenue
Cash return on assets|operating cash divided by average total assets
Cash conversion of earnings|operating cash divided by positive net income
Capital expenditure coverage|operating cash divided by capital spending
Increase in operating receivables|a use of operating cash because sales exceed receipts
Increase in operating payables|a source of operating cash because purchases exceed supplier payments

Inventories
FIFO|oldest purchase costs assigned to units sold first
LIFO|most recent costs assigned to units sold first
Weighted average cost|total available cost divided by total available units under periodic averaging
Specific identification|tracking the actual cost of a unique diamond
Net realizable value|estimated selling price less completion and selling costs
LIFO reserve|FIFO inventory less LIFO inventory
LIFO liquidation|selling through older cost layers as inventory quantities fall
Inventory turnover|cost of sales divided by average inventory

Long-lived assets
Straight-line method|a constant annual charge over useful life
Units of production|a depreciation charge tied to physical output
Declining balance|a fixed rate applied to opening carrying value
Residual value|estimated net disposal proceeds at the end of useful life
Impairment loss|a carrying amount written down to a lower recoverable amount under IFRS
Revaluation model|periodically restating an entire asset class to fair value under IFRS
Capitalization|recording qualifying expenditure as an asset
Amortization|systematic allocation of a finite-life patent's cost

Long-term liabilities and equity
Lease liability|present value of qualifying unpaid lease payments at commencement
Right-of-use asset|the lessee's recognized right to use equipment
Defined contribution plan|an employer obligation limited to promised contributions
Defined benefit plan|a pension promising a salary-based retirement benefit
Funded status|fair value of pension assets less the benefit obligation
Stock option|employee right to buy shares at an exercise price
Vesting period|required service before an award becomes unconditional
Bond discount|a positive shortfall of issue proceeds below face value

Income taxes
Tax base|the value assigned to an item for tax purposes
Taxable income|earnings subject to tax under tax rules
Permanent difference|a nondeductible fine that will never reverse
Temporary difference|a book and tax timing difference expected to reverse
Deferred tax asset|recognized benefit of future deductible amounts
Deferred tax liability|recognized future tax from taxable reversals
Effective tax rate|total income tax expense divided by pretax accounting income
Valuation allowance|a US GAAP reduction for deferred tax benefits unlikely to be realized

Reporting quality
Aggressive reporting|biased estimates accelerating income into the current period
Conservative bias|deliberately overstating an expected loss today
Channel stuffing|pressuring distributors to take excess goods before year-end
Bill and hold|invoicing goods while retaining physical custody for the buyer
Earnings smoothing|shifting results between periods to reduce reported volatility
Big bath|concentrating unusually large charges in an already poor year
Non-GAAP measure|management-adjusted earnings excluding selected expenses
Audit scope limitation|an auditor unable to obtain necessary evidence

Financial analysis techniques
Current ratio|current assets divided by current liabilities
Quick ratio|cash, short-term investments and receivables divided by current liabilities
Cash ratio|cash and short-term investments divided by current liabilities
Net margin|net income per dollar of sales
Asset turnover|sales divided by average assets
Equity multiplier|average assets divided by average equity
Return on equity|net income divided by average equity
Interest coverage|EBIT divided by interest expense

Financial statement modeling
Top-down forecast|starting from national growth and industry share
Bottom-up forecast|starting from store count and sales per store
Revenue driver|units sold multiplied by average selling price
Common-size projection|estimating an expense as a constant share of sales
Sensitivity analysis|varying a single assumption holding others fixed
Scenario analysis|changing demand, prices and wages together in a recession case
Balancing item|a revolving facility drawn to close a funding shortfall
Circularity|interest affects borrowing needs which in turn determine interest

#equity
Market structure and trading
Market order|seeking immediate execution at available prices
Limit order|buying only at or below a specified maximum
Stop sell order|triggering a market sale when a downside threshold is reached
Short sale|selling borrowed shares in anticipation of a decline
Margin purchase|financing part of a stock acquisition with broker credit
Broker|an agent arranging trades for clients
Dealer|a principal quoting trades from inventory
Clearinghouse|an intermediary guaranteeing cleared obligations through novation

Security market indexes
Price weighting|allocating greater influence to higher share prices regardless of share count
Equal weighting|allocating identical dollars to each constituent at reset
Capitalization weighting|weighting by price times all shares outstanding
Float adjustment|excluding strategic holdings unavailable for public trading
Fundamental weighting|using accounting quantities such as sales to set weights
Total return index|reinvesting constituent distributions into the benchmark
Rebalancing|resetting holdings to target weights without changing membership
Reconstitution|adding or removing constituents at a scheduled review

Market efficiency
Weak form|the hypothesis restricted to information in historical market data
Semi-strong form|the hypothesis incorporating all public but no private information
Strong form|the hypothesis incorporating even private information
Abnormal return|actual performance less model-implied expected performance
Event study|examining abnormal returns around earnings announcements
Momentum|recent winners continuing to outperform over intermediate horizons
January effect|unusually high historical stock returns in the first calendar month
Limits to arbitrage|shorting constraints allowing mispricing to persist

Equity securities
Common share|a residual ownership claim normally carrying votes
Cumulative preferred|past omitted dividends must be settled before common dividends
Convertible preferred|a preferred claim exchangeable for ordinary shares
Participating preferred|a preferred claim sharing extra profits beyond the stated dividend
Depositary receipt|a local certificate representing foreign shares held in custody
Rights offering|existing shareholders receiving proportional subscription privileges
Private equity|ownership stakes negotiated outside public equity markets
Callable preferred|a preferred issue redeemable at the issuer's discretion

Company analysis and history
Revenue mix|the proportion of sales from each segment
Pricing power|raising selling prices without material customer loss
Operating leverage|fixed operating costs amplifying EBIT changes relative to sales
Financial leverage|fixed financing charges amplifying EPS changes relative to EBIT
Gross margin|sales less cost of sales as a percentage of sales
Capital intensity|the asset investment required per dollar of sales
Unit economics|revenue and incremental costs attributable to a single customer
Organic growth|sales changes excluding acquisitions and currency translation effects

Industry competition
Supplier power|a sole input producer able to demand higher prices
Buyer power|a dominant retailer negotiating large discounts
Substitution threat|teleconferencing replacing business airline travel
Entry barrier|a license requirement preventing new competitors
Competitive rivalry|incumbent firms repeatedly undercutting each other's prices
Concentration index|the sum of squared market shares
Cost leadership|building a sustainable advantage through lower unit expenses
Differentiation|offering unique features supporting premium pricing

Company forecasting
Volume forecast|estimating shipments from factory utilization
Price forecast|projecting realized selling rates after discounts
Market share forecast|estimating the company's fraction of future industry sales
Margin forecast|projecting operating profit as a share of sales
Maintenance capex|planned spending to sustain existing productive capacity
Expansion capex|planned investment in incremental productive capacity
Base case|the central operating scenario in a forecast
Forecast horizon|the period modeled explicitly before terminal assumptions

Equity valuation
Gordon model|next dividend divided by required return less sustainable growth
Dividend yield|annual dividends per share divided by share price
Trailing P/E|price divided by earnings from the last twelve months
Forward P/E|price divided by forecast earnings per share
Price to book|market equity divided by accounting equity
Enterprise value|market equity plus debt, preferred and minority interests less excess cash
Asset-based valuation|estimated market value of assets less liabilities
Multistage dividend model|discounting dividends through changing growth regimes

#fixed-income
Bond features
Indenture|the contract specifying issuer obligations and investor rights
Affirmative covenant|a requirement to provide audited statements
Negative covenant|a restriction on additional secured borrowing
Face value|principal promised at maturity on a standard bullet issue
Coupon rate|annual contractual interest divided by par
Maturity date|the scheduled final principal repayment date
Seniority|priority of a claim in liquidation
Collateral|specific assets pledged to support repayment

Bond cash flow structures
Bullet|all principal repaid in one final installment
Fully amortizing|regular principal reductions leave no final balloon
Partially amortizing|periodic principal reductions followed by a balloon
Zero coupon|an issue with no interim interest payments sold at a discount
Step-up coupon|a scheduled increase in the contractual interest rate
Payment in kind|interest settled with additional securities
Callable bond|the borrower may redeem early at agreed prices
Putable bond|the holder may demand early repayment at agreed prices

Issuance and trading
Primary market|new bonds sold to raise issuer funds
Secondary market|existing bonds traded between investors
Firm commitment|a bank buys the entire issue and bears resale risk
Best efforts|a bank markets securities without promising to buy unsold bonds
Shelf registration|registering securities for staged offerings over time
Private placement|negotiating an issue directly with a small investor group
Bid-ask spread|the gap between dealer selling and buying quotes
On-the-run issue|the latest benchmark issue for a particular maturity

Corporate debt markets
Commercial paper|a short-term unsecured corporate promissory note
Revolver|a reusable bank credit line up to a stated limit
Syndicated loan|one lending facility funded by several banks
Repo|selling securities with an agreement to repurchase them
Haircut|the collateral value buffer above cash advanced
Bridge financing|temporary funding pending a longer-term issue
High-yield debt|debt rated below investment grade
Secured loan|a bank advance backed by a specific lien

Government debt markets
Sovereign debt|an obligation issued directly by a national treasury
Supranational debt|a bond issued by a multilateral development bank
Agency debt|a borrowing by a government-sponsored entity
General obligation municipal|a local bond supported by broad taxing power
Revenue municipal|a local bond serviced from designated toll receipts
Uniform price auction|all successful bidders paying the clearing price
Discriminatory auction|successful bidders paying their respective bid prices
Inflation-linked treasury|government principal adjusted with a consumer price index

Bond prices and yields
Full price|the settlement amount including earned coupon interest
Clean price|the quoted amount excluding accrued interest
Accrued interest|coupon earned by the seller since the last payment
Premium bond|a price above face when coupon exceeds yield on a standard fixed bond
Discount bond|a price below face when coupon falls short of yield on a standard fixed bond
Yield to maturity|the single discount rate equating promised cash flows with full price
Matrix pricing|inferring value from comparable traded issues
Pull to par|clean price converging toward face as maturity approaches at constant yield

Fixed-rate yield spreads
Current yield|annual coupon cash divided by market price
Yield to call|a return calculation assuming redemption at a specified call date
Yield to worst|the lowest applicable redemption yield excluding default
G-spread|yield over an interpolated government benchmark
I-spread|yield over an interpolated swap benchmark
Z-spread|a constant addition to spot rates matching discounted promised flows to price
Option-adjusted spread|a modeled spread after stripping embedded option effects
Benchmark spread|a simple yield gap against a named reference bond

Floating rates and money markets
Reference rate|the underlying benchmark used at coupon reset
Quoted margin|the contractual addition to the reference rate
Discount margin|the market-required spread used to reconcile projected payments with price
Rate cap|a ceiling on the coupon at reset
Rate floor|a lower bound on the coupon at reset
Reset lag|a delay between benchmark observation and rate adjustment
Bank discount yield|annualizing a bill discount relative to face on a 360-day basis
Add-on yield|annualizing interest relative to the sum originally invested

Spot, par and forward curves
Spot rate|a zero-coupon yield from today to a given date
Par rate|the coupon rate pricing a hypothetical bond at face value
Forward rate|a rate implied today for a future borrowing interval
Bootstrapping|solving discount factors sequentially from quoted instruments
Upward slope|long yields above short yields
Inversion|short yields above long yields
Parallel shift|all maturities changing by the same number of basis points
Steepening|a widening long-minus-short yield difference

Interest rate risk and return
Coupon income|contractual periodic interest received
Reinvestment income|interest earned on earlier coupon payments
Capital gain|positive resale proceeds above acquisition cost
Price risk|exposure to a lower sale price when yields rise
Reinvestment risk|exposure to lower earnings on coupons when yields fall
Investment horizon|time until the investor plans to liquidate
Horizon yield|annualized realized return incorporating interim reinvestment and sale proceeds
Duration matching|aligning cash flow timing sensitivity with the holding horizon to offset rate effects

Yield duration
Macaulay duration|present-value-weighted average time to contractual cash flows
Modified duration|negative first derivative of price with respect to yield divided by price
Money duration|modified duration times full position value
PVBP|approximate money change for a single basis point yield move
Zero-coupon duration|Macaulay duration equal to maturity because there is only one payment
Coupon effect|higher coupons generally shorten duration at equal yield and maturity
Yield effect|higher yields reduce the relative weight of distant fixed payments
First-order approximation|estimating percentage price change as minus modified duration times yield change

Convexity and portfolio risk
Convexity|second yield derivative of price scaled by price
Convexity correction|half of convexity times squared yield change
Positive curvature|a gain from falling yields exceeding the loss from an equal rise
Negative curvature|upside compressed by likely exercise of an issuer call
Money convexity|position value multiplied by convexity
Portfolio duration|value-weighted average component durations under a common yield change
Barbell|a combination of short and long maturities avoiding the middle
Bullet strategy|concentrating portfolio maturities around a single date

Curve and empirical risk
Effective duration|revaluing under symmetric benchmark shifts and dividing price difference by twice price times shock
Effective convexity|summing shocked prices less twice initial price and scaling by price and squared shock
Key rate duration|sensitivity to a move at one selected curve maturity
Empirical duration|estimating rate sensitivity from historical price observations
One-sided duration|measuring sensitivity using only an upward or downward shock
Curve twist|short and long rates moving in opposite directions
Spread duration|sensitivity to a credit spread change holding benchmark yields fixed
Model-based sensitivity|a risk estimate derived from theoretical repricing instead of realized data

Credit risk
Probability of default|likelihood of a credit event over a stated period
Loss given default|fraction of exposure lost conditional on default
Exposure at default|amount outstanding when the credit event occurs
Recovery rate|fraction of the claim recovered after default
Expected loss|default probability times exposure times proportional loss given default under fixed assumptions
Migration risk|potential deterioration in credit rating
Spread widening|an increase in yield compensation over the benchmark
Subordination|contractual ranking behind more senior creditors

Government credit analysis
Fiscal capacity|ability to raise tax revenue to service debt
Debt burden|public debt relative to national output
Interest burden|government interest payments divided by revenue
External liquidity|foreign reserves available to cover short-term external obligations
Monetary flexibility|scope to adjust policy in an independently issued currency
Willingness to pay|political commitment to honor obligations despite alternatives
Institutional quality|predictable enforcement and credible public governance
Currency mismatch|foreign currency liabilities serviced mainly from local currency receipts

Corporate credit analysis
Business risk|uncertainty in operating cash flows from competitive conditions
Financial risk|additional default pressure from debt financing
Debt to EBITDA|borrowings divided by operating earnings before depreciation and amortization
EBIT coverage|operating profit after depreciation divided by interest
Net debt|gross borrowings less available cash
Covenant headroom|the distance from a contractual financial limit
Structural subordination|parent creditors ranking behind subsidiary creditors on subsidiary assets
Refinancing risk|difficulty replacing debt when it matures

Securitization
Originator|the lender initially extending the loans
Special purpose vehicle|the separate entity buying assets and issuing backed securities
Servicer|the party collecting borrower payments and handling arrears
True sale|a transfer legally removing assets from the seller's estate
Bankruptcy remoteness|isolation of a pool from sponsor insolvency
Pooling|combining individual receivables into a common asset base
Tranching|issuing classes with different payment priorities
Waterfall|contractual sequence allocating cash among claims

Asset-backed securities
Overcollateralization|asset principal exceeding issued debt principal
Excess spread|asset income remaining after funding costs and fees
Reserve account|a funded cash cushion available for losses
First-loss tranche|the class absorbing initial credit losses
Revolving period|principal collections used to purchase new receivables
Early amortization|a trigger ending reinvestment before schedule
Auto ABS|a pool serviced by vehicle loan repayments
CLO|securities backed primarily by leveraged corporate loans

Mortgage-backed securities
Prepayment|a homeowner repaying principal ahead of schedule
Contraction risk|faster refinancing shortening expected security life
Extension risk|slower repayments lengthening security life as rates rise
Pass-through|investors sharing net mortgage cash flows proportionally
Sequential-pay CMO|principal directed to one tranche until retired before the next
Planned amortization class|a protected principal schedule within a specified prepayment range
Support tranche|the class absorbing variability to protect a planned schedule
Loan to value|outstanding mortgage principal divided by property value

#derivatives
Derivative markets
Underlying|the reference asset determining derivative value
Notional|the reference amount used to compute payments
Exchange trading|standard contracts matched on an organized venue
OTC trading|custom terms negotiated bilaterally
Central clearing|a clearing entity becoming counterparty to both sides
Initial margin|collateral posted when opening a futures position
Variation margin|cash transferred for daily mark-to-market changes
Counterparty risk|the other party failing to honor a profitable contract

Commitments and contingent claims
Long forward|a binding future purchase at a fixed delivery price in a bilateral contract
Short forward|a binding future sale at a fixed delivery price in a bilateral contract
Futures contract|a standardized commitment settled through daily marking
Call buyer|the right to buy at the strike
Put buyer|the right to sell at the strike
Call writer|an obligation to sell upon exercise
Put writer|an obligation to buy upon exercise
Swap|an agreement to exchange a sequence of cash flows

Derivative uses and risks
Hedging|offsetting an existing price exposure
Speculation|taking a directional exposure to profit from a forecast
Arbitrage|locking in a riskless net gain without net investment
Basis risk|a hedge instrument diverging from the underlying exposure
Leverage|large economic exposure for a small initial outlay
Liquidity risk|difficulty closing out without material price impact
Rollover risk|uncertain terms when replacing an expiring hedge
Protective put|retaining a share while buying downside protection on it

Replication and carry
Cash and carry|buying and financing spot while selling an overpriced forward
Reverse cash and carry|shorting spot and buying an underpriced forward
Convenience yield|a noncash benefit from having physical inventory available
Storage cost|warehouse expense increasing fair commodity forward price
Dividend income|a cash benefit reducing fair equity forward price
Financing cost|interest paid to fund inventory
Replication|combining traded instruments to duplicate a payoff
Law of one price|identical state-contingent cash flows requiring equal prices in frictionless markets

Forward prices and values
Delivery price|the fixed contractual amount agreed at trade inception
Current forward price|the delivery amount making a new contract worth zero today
Long value at expiry|terminal spot less agreed delivery price
Short value at expiry|agreed delivery price less terminal spot
Long interim value|present value of current forward price less original delivery price for the same date
At-market inception value|zero for a newly negotiated fair forward with no upfront payment
FRA fixed payer|the party benefiting when the reference fixing exceeds the agreed rate
Advance settlement|discounting an interest difference to the start of the loan period

Futures pricing
Daily settlement|realizing gains and losses at each trading day's close
Maintenance margin|the minimum account balance before a call
Margin call|a demand to replenish depleted collateral
Convergence|futures price meeting spot at physical delivery
Contango|a futures quote above today's spot
Backwardation|a futures quote below today's spot
Positive rate-price correlation|long futures gains tend to arrive at favorable reinvestment rates
Deterministic interest rates|known future rates eliminating the usual futures-forward timing adjustment

Swap valuation
Par swap rate|the fixed rate equating leg values at inception
Pay-fixed swap|receiving floating and paying a constant rate
Receive-fixed swap|receiving a constant rate and paying floating
Net settlement|transferring only the difference between same-currency payments
Currency swap|exchanging cash flows denominated in different currencies
Equity swap|exchanging an equity return for a financing return
Swap annuity|the sum of payment discount factors times accrual fractions
Fixed receiver value|present value of fixed receipts less floating payments

Option valuation
Call intrinsic value|the larger of zero and spot minus strike
Put intrinsic value|the larger of zero and strike minus spot
Time value|premium less immediate exercise value
At the money|spot equal to strike
European exercise|exercise permitted only at maturity
American exercise|exercise permitted throughout the contract term
Long call profit at expiry|call payoff less premium ignoring financing
Volatility effect|more dispersion typically increases both vanilla option premiums

Put–call parity
Protective put|holding stock plus a long put
Fiduciary call|holding a call plus a bond paying the strike
Synthetic stock|long call, short put and a bond paying the strike
Synthetic forward|long call and short put at a common strike and date
Synthetic put|long call plus strike bond less stock
Synthetic call|long stock plus put less strike bond
Covered call|long stock and short call
Parity assumptions|European options on the same non-dividend stock with identical strikes and maturities

One-period binomial pricing
Up factor|the high terminal stock price divided by today's stock price
Down factor|the low terminal stock price divided by today's stock price
Hedge ratio|difference in two derivative payoffs divided by the stock price difference
Risk-neutral up probability|risk-free gross return less down factor divided by the up-down spread
No-arbitrage condition|risk-free gross return strictly between down and up factors
Replicating bond|the riskless holding completing a stock-based payoff match
Risk-neutral valuation|discounting the pricing-probability expected payoff at the riskless rate
Physical probability|an estimate of the actual chance of a stock price rise

#alternatives
Alternative investment structures
Direct investing|buying an asset without a pooled vehicle
Co-investing|investing alongside a fund in one of its deals
Fund investing|delegating selection to a pooled vehicle
General partner|the partnership manager with investment authority
Limited partner|a passive investor committing capital to the partnership
Capital call|a request to fund part of a prior commitment
Lockup|an initial period prohibiting redemption
Side letter|separately negotiated terms for a specific investor

Alternative performance and fees
Management fee|a recurring charge based on assets or commitments
Carried interest|the manager's contractual share of profits
Hard hurdle|incentive fees charged only on returns above a threshold
High-water mark|a prior value peak that must be recovered before new incentive fees
Clawback|returning excess performance compensation previously distributed
DPI|cumulative distributions divided by paid-in capital
RVPI|remaining fund value divided by paid-in capital
TVPI|distributed plus residual value divided by paid-in capital

Private capital
Venture capital|equity backing an early-stage startup
Growth equity|a minority investment funding expansion of an established firm
Leveraged buyout|acquiring control with substantial borrowed funds
Mezzanine debt|junior borrowing often packaged with warrants
Distressed debt|buying claims on a troubled borrower at deep discounts
Direct lending|a private fund originating loans to operating businesses
Trade sale|an exit through sale to a strategic acquirer
Secondary buyout|an exit through sale to another buyout sponsor

Real estate and infrastructure
Net operating income|property income after operating costs before financing and depreciation
Capitalization rate|annual NOI divided by property value
REIT|a pooled real estate trust with distribution requirements
Core property|a stabilized fully leased building with low leverage
Value-add property|a building needing upgrades and improved leasing
Greenfield project|building a new road from scratch
Brownfield project|upgrading an existing operating airport
Availability payment|a public agency paying for service readiness regardless of traffic

Natural resources
Timberland|forest acreage with flexible harvest timing
Farmland|productive land generating crop receipts or agricultural rent
Commodity spot return|change in the underlying physical price
Roll return|the return component from replacing maturing futures and curve convergence
Collateral return|interest on cash backing futures exposure
Convenience yield|operational benefit of holding physical stock
Storage expense|warehouse and insurance costs on physical inventory
Seasonality|recurring harvest-related supply patterns

Hedge funds
Long-short equity|owning undervalued shares while shorting expensive ones
Merger arbitrage|trading the gap between takeover price and target price
Convertible arbitrage|buying a convertible and hedging its equity exposure
Global macro|directional positions driven by economic policy views
Managed futures|systematic trend positions across futures markets
Fund of funds|a portfolio allocating to multiple external hedge managers
Redemption gate|a limit on how much investors may withdraw per period
Survivorship bias|excluding failed funds from historical performance

Digital assets
Distributed ledger|a synchronized record maintained across network participants
Blockchain|a ledger organized in cryptographically linked blocks
Private key|secret material enabling a transaction signature
Public key|material allowing verification of a matching signature
Proof of work|consensus based on computational effort
Proof of stake|consensus involving validators pledging tokens
Stablecoin|a token designed to track a reference value
Smart contract|code executing agreed conditions on a ledger

#portfolio-management
Portfolio risk and return I
Diversification|combining imperfectly correlated exposures to reduce risk
Minimum variance frontier|lowest attainable variance for each expected return
Efficient frontier|highest attainable expected return for each feasible risk on the upper boundary
Global minimum variance portfolio|the risky combination with least possible variance
Indifference curve|risk-return combinations delivering identical utility
Risk aversion|preferring lower volatility at equal expected return
Capital allocation line|combinations of a riskless asset and a given risky portfolio
Tangency portfolio|the risky portfolio maximizing the Sharpe ratio

Portfolio risk and return II
Beta|asset-market covariance divided by market variance
Systematic risk|economy-wide uncertainty remaining after broad diversification
Idiosyncratic risk|company-specific uncertainty diversifiable across firms
Security market line|CAPM expected return plotted against beta
Capital market line|efficient portfolio expected return plotted against total volatility under CAPM
Sharpe ratio|excess return per unit of total volatility
Treynor ratio|excess return per unit of beta
Jensen alpha|realized return less the CAPM benchmark return

Portfolio management process
Planning|establishing objectives and constraints before investing
Execution|implementing portfolio decisions through trades
Monitoring|tracking changes in client circumstances and exposures
Rebalancing|restoring allocations to policy weights
Performance attribution|decomposing active return into sources
Defined benefit sponsor|an institution funding formula-based pension obligations
Endowment|a pool supporting a nonprofit's continuing spending
Open-end mutual fund|a pooled vehicle issuing and redeeming shares at NAV

Portfolio planning and construction
Risk capacity|financial ability to withstand losses
Risk willingness|psychological comfort with uncertainty
Liquidity constraint|a need to fund near-term tuition
Time horizon|years until planned retirement withdrawals begin
Tax constraint|a need to manage taxable realized gains
Legal constraint|a statutory limit on pension fund holdings
Strategic allocation|long-term policy weights across asset categories
Tactical allocation|temporary departures from policy weights based on short-term views

Behavioral biases
Anchoring|relying heavily on an initial price estimate
Confirmation bias|seeking only evidence supporting a prior thesis
Availability bias|judging likelihood by ease of recall
Mental accounting|treating identical funds differently based on source
Loss aversion|a loss hurting more than an equal gain pleases
Endowment bias|valuing a security more simply because it is owned
Overconfidence|placing excessively narrow bounds on forecasts
Status quo bias|keeping default allocations out of inertia

Risk management
Risk appetite|the broad level of uncertainty an organization is willing to accept
Risk budgeting|allocating permitted exposure among desks
Value at risk|a loss quantile over a stated horizon
Expected shortfall|mean loss in the worst specified tail
Stress testing|estimating losses under extreme specified shocks
Risk avoidance|exiting the activity creating the exposure
Risk transfer|buying insurance to shift a loss to another party
Risk retention|deliberately absorbing losses on the firm's own balance sheet

#ethics
Ethics and professional trust
Information asymmetry|a client knowing far less about a product than its seller
Fiduciary responsibility|a duty to act in another person's best interest
Situational influence|desk culture pressuring an analyst to bend rules
Ethical blind spot|failing to recognize a moral issue in a commercial choice
Conflict of interest|personal rewards potentially compromising professional judgment
Professional competence|maintaining skills required to serve clients effectively
Stakeholder analysis|identifying everyone affected before making a decision
Reflection|reviewing the consequences of a prior ethical decision

Code and professional standards
Professionalism|the standards group addressing knowledge of law and misconduct
Integrity of capital markets|the standards group addressing manipulation and material nonpublic information
Duties to clients|the standards group addressing suitability and fair dealing
Duties to employers|the standards group addressing outside compensation and supervisory responsibilities
Investment analysis and actions|the standards group addressing research basis and record retention
Conflicts of interest|the standards group addressing transaction priority and referral compensation
Member and candidate responsibilities|the standards group addressing references to the designation and exam conduct
Code of Ethics|broad aspirational principles guiding investment professionals

Guidance on Standards I–VII
Knowledge of the law|following the stricter applicable requirement when rules differ
Independence and objectivity|declining luxury travel offered in return for favorable research
Misrepresentation|presenting another analyst's work as one's own
Material nonpublic information|refraining from trading on confidential merger news
Market manipulation|arranging matched trades to create misleading volume
Fair dealing|distributing a changed recommendation fairly to eligible clients
Suitability|assessing an investment against a client's objectives and overall portfolio
Confidentiality|protecting a former client's private records when no exception applies

Global investment performance standards
Composite|a grouping of portfolios managed to a similar mandate
Firm definition|the boundary of the organization claiming compliance
Verification|an independent firm-wide assessment of relevant policies and procedures
Performance examination|independent testing focused on a specific composite or pooled fund
Discretionary mandate|authority to implement the intended strategy for a client
Cherry-picking|presenting only successful accounts to suggest superior performance
Time-weighted return|linked subperiod performance neutralizing external cash flow timing
Gross-of-fees return|performance after transaction costs but before investment management fees

Ethics in practice
Priority of transactions|executing suitable client orders before a personal trade
Referral fees|disclosing the nature and estimated value of compensation for introductions
Reasonable basis|examining assumptions before relying on third-party research
Record retention|preserving evidence supporting research recommendations
Additional compensation|obtaining written consent from all involved parties before accepting conflicting outside pay
Supervisor responsibility|making reasonable efforts to prevent and detect violations by staff
Exam conduct|refusing to reveal confidential test questions
Designation use|avoiding claims that the charter guarantees superior performance
`;
