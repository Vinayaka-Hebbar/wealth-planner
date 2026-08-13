Create a polished, modern **personal investment and wealth-planning web application** for an Indian user. The application should feel like a real fintech dashboard—not a generic calculator. The main purpose is to track my current financial assets, model compound growth, plan monthly investments, and show exactly what is required to reach financial goals such as **₹1 Crore**.

## My current financial profile

Use these values as the initial demo data:

* Age: **30**
* Monthly income: **₹1,50,000**
* Expected monthly savings/investment capacity: **₹1,00,000**
* Debt: **₹0**
* Bank balance: **₹17,00,000**
* EPF/PF current balance: **₹2,18,561**
* PF employee balance: **₹1,46,463**
* PF employer balance: **₹72,098**
* Current employee PF contribution: **₹8,500/month**
* Current employer PF contribution: **₹7,250/month**
* EPS contribution: **₹1,250/month**
* Total EPF contribution used for investment projection: **₹15,750/month**
* Current financial assets excluding EPS pension value: **₹19,18,561**
* Primary goal: **₹1,00,00,000**
* Goal duration: **3 years / 36 months**

All values must be editable from the UI.

## Overall design

Create a premium Indian fintech-style dashboard.

Do not make it look like an admin panel or spreadsheet.

Use:

* modern typography
* large financial numbers
* compact information cards
* rounded panels
* subtle borders
* dark and light mode
* responsive desktop/mobile layouts
* Indian currency formatting such as `₹17.00L`, `₹73.4L`, `₹1.00Cr`
* clean charts with meaningful tooltips
* minimal gradients
* strong visual hierarchy
* no excessive animations
* no glassmorphism everywhere
* no oversized empty cards

The UI should make it immediately obvious:

**Where am I now? → Where will I be? → What do I need to change?**

## Dashboard

The main dashboard should show a large **Net Worth** card.

Example:

**Current Net Worth**
₹19.19L

Break it down into:

* Bank / Cash — ₹17.00L
* EPF — ₹2.19L
* Other investments
* Debt — ₹0

Show a donut or allocation chart beside it.

Also display:

* Monthly income
* Monthly expenses
* Monthly investment
* Savings rate
* Emergency fund coverage
* Total monthly PF contribution
* Goal completion percentage

Calculate savings rate automatically.

For the sample profile:

₹1.5L income and ₹1L savings should show approximately **66.7% savings rate**.

## Accounts

Create an **Accounts** section where financial accounts can be created and edited.

Account types should include:

* Savings Account
* Fixed Deposit
* EPF
* PPF
* Mutual Fund
* Equity
* Debt Fund
* Gold
* NPS
* Cash
* Other

Example accounts:

### Bank Account

Current balance:

**₹17,00,000**

Fields:

* account name
* account type
* institution
* current balance
* interest rate
* liquidity
* taxable/non-taxable
* include in goal calculation

### EPF Account

Current balance:

**₹2,18,561**

Show:

Employee share
₹1,46,463

Employer share
₹72,098

Monthly Employee Contribution
₹8,500

Monthly Employer Contribution
₹7,250

EPS Contribution
₹1,250

Allow the PF interest rate to be configurable.

Default projection assumption:

**8.25% annually**

Clearly separate EPS from freely investable EPF assets.

## Goal Planner

Create a dedicated **Goals** page.

Primary example:

# ₹1 Crore Goal

Target:

**₹1,00,00,000**

Deadline:

**36 months**

Current assets:

**₹19.19L**

Monthly non-PF investment:

**₹1L**

Monthly PF addition:

**₹15,750**

The goal card should prominently show:

* Target corpus
* Current corpus
* Percentage completed
* Months remaining
* Expected corpus at deadline
* Expected shortfall
* Required monthly investment
* Required annual return
* Status: On Track / Needs Adjustment / At Risk

Do not merely show whether the goal succeeds.

Explain **why** it succeeds or fails.

Example:

> At your current ₹1L monthly investment and assumed 10% annual investment return, you are projected to reach approximately ₹73L instead of ₹1Cr.

Then show:

**Gap: ~₹27L**

and:

**Required monthly investment: ~₹1.6L**

Values must be calculated dynamically rather than hard-coded.

## Goal Progress Visualization

Create a large graph showing:

* current corpus
* monthly contributions
* investment growth
* PF growth
* ₹1Cr target line
* projected final corpus

X-axis:

Month 0 → Month 36

Y-axis:

Net worth

Allow toggling:

* Contributions
* Investment returns
* PF
* Total wealth
* Goal line

The graph should visually distinguish **money I contributed** from **money earned through investment growth**.

## Investment Return Simulator

Create an interactive compound-growth simulator.

Inputs:

* initial investment
* monthly SIP
* annual return
* investment duration
* annual SIP increase
* inflation
* tax estimate

Allow annual-return scenarios such as:

* 6%
* 8%
* 10%
* 12%
* 15%

Do not imply these returns are guaranteed.

Display:

### Conservative

8% assumed return

### Expected / Planning Case

10% assumed return

### Optimistic

12% assumed return

### High Risk

15% assumed return

The application must visually warn that **15% should not be treated as a dependable return for a fixed 3-year financial goal**.

## Step-Up SIP Planner

This feature is important.

Allow users to define:

Current SIP:

**₹1,00,000/month**

Annual increase:

* 0%
* 5%
* 10%
* 15%
* custom

Show examples like:

Year 1
₹1.00L/month

Year 2
₹1.10L/month

Year 3
₹1.21L/month

Then calculate the final corpus.

Also provide a reverse calculator:

> How much must I increase my SIP every year to reach ₹1Cr?

## Required SIP Calculator

Provide a calculator where the user enters:

* target corpus
* current balance
* years
* expected return
* PF/current recurring contributions

Output:

**Required monthly investment**

For example:

Target: ₹1Cr
Current financial assets: ₹19.19L
Duration: 3 years
Return assumption: 10%

Calculate how much additional monthly investment is required.

Clearly separate:

**Current SIP:** ₹1L
**Required SIP:** approximately ₹1.6L
**Monthly gap:** approximately ₹60K+

## Passive Income Planner

Include a page for planning income after reaching a corpus.

Example corpus values:

* ₹50L
* ₹75L
* ₹1Cr
* ₹1.5Cr
* custom

Show monthly withdrawal at:

* 3%
* 4%
* 5%
* 6%
* 8%

Example for ₹1Cr:

3% → ₹25,000/month
4% → ₹33,333/month
5% → ₹41,667/month
6% → ₹50,000/month

Clearly explain:

**Withdrawal rate is not the same as guaranteed investment return.**

Show how the portfolio might evolve while withdrawals occur.

## Emergency Fund Planner

Estimate current monthly expenses from:

Monthly income − Monthly savings

For this profile:

₹1.5L − ₹1L = approximately **₹50,000/month**

Show emergency-fund targets:

3 months → ₹1.5L
6 months → ₹3L
9 months → ₹4.5L
12 months → ₹6L

Default recommended reserve:

**₹4.5L / 9 months**

Allow the user to adjust expenses manually.

Money reserved for emergencies should optionally be excluded from aggressive investment projections.

## Investment Allocation Planner

Create an asset-allocation builder.

Example default allocation for long-term wealth accumulation:

* Broad Equity Index Funds — 60%
* High-quality debt / fixed income — 30%
* Gold — 10%

For ₹1L/month this becomes:

₹60,000 equity
₹30,000 debt
₹10,000 gold

Allow sliders to modify percentages.

Always enforce a total allocation of **100%**.

Show:

* current allocation
* target allocation
* rupee amount per month
* expected weighted return
* estimated volatility/risk level

Use labels such as:

Conservative
Balanced
Growth
Aggressive

Avoid recommending individual stocks.

## Scenario Comparison

Provide a powerful scenario comparison tool.

Allow three scenarios side-by-side:

### Current Plan

₹1L/month
10% return

### Increased Investment

₹1.3L/month
10% return

### ₹1Cr Target Plan

Required monthly SIP
10% return

Compare:

* total contributions
* investment gains
* PF value
* final corpus
* target gap
* target achievement date

## Milestone Tracker

Show estimated dates for reaching:

₹25L
₹50L
₹75L
₹1Cr
₹1.25Cr
₹1.5Cr
₹2Cr

Create a horizontal wealth timeline.

Highlight completed milestones and estimated future dates.

## Contribution Calendar

Provide a monthly contribution history.

Example:

August 2026

Investment SIP
₹1,00,000

Employee PF
₹8,500

Employer PF
₹7,250

Total wealth contribution
₹1,15,750

Show contribution consistency as a calendar/heatmap without turning the app into a gamified product.

## Projection Table

Allow switching between graph and detailed table.

Columns:

* Month
* Starting balance
* Bank / invested assets
* SIP contribution
* Investment return
* PF contribution
* PF interest
* Ending balance
* Target completion %

Allow export to:

* CSV
* PDF

## What-If Controls

Create a global simulation panel.

Allow changing:

* salary
* monthly expenses
* monthly SIP
* yearly salary growth
* yearly SIP growth
* investment return
* PF contribution
* PF rate
* inflation
* target amount
* target duration

Changes should instantly recalculate the entire dashboard.

## Insights

Create an **Insights** section that generates useful plain-language observations.

Examples:

> You currently save 66.7% of your monthly income.

> At your current savings rate, contributions—not investment returns—will be the main driver of wealth growth over the next three years.

> Increasing your monthly SIP has a much larger and more predictable effect on reaching ₹1Cr than assuming a higher market return.

> Your PF provides a stable retirement-oriented component of your financial assets.

> Your ₹1Cr goal is currently behind schedule under the selected assumptions.

Do not use fear-based language.

## Data Model

Create data structures similar to:

```ts
interface FinancialAccount {
  id: string;
  name: string;
  type:
    | "bank"
    | "epf"
    | "ppf"
    | "mutual-fund"
    | "equity"
    | "debt"
    | "gold"
    | "nps"
    | "cash"
    | "other";
  balance: number;
  annualReturn?: number;
  monthlyContribution?: number;
  liquid: boolean;
  includeInNetWorth: boolean;
  includeInGoalProjection: boolean;
}

interface InvestmentGoal {
  id: string;
  name: string;
  targetAmount: number;
  targetDate: Date;
  currentAmount: number;
  monthlyContribution: number;
  assumedAnnualReturn: number;
}
```

Keep calculation logic separate from UI components.

## Calculation Requirements

Use proper monthly compounding.

Support both:

### Lump Sum

Future value of current assets.

### Recurring Investment

Future value of monthly contributions.

Do not incorrectly apply annual return directly every month.

Use:

```text
monthlyRate = (1 + annualRate)^(1/12) - 1
```

Calculate each account independently where appropriate, then combine them into total projected net worth.

PF should have its own growth rate rather than automatically using equity return assumptions.

## Technology

Build it using:

* React
* TypeScript
* Tailwind CSS
* shadcn/ui
* Recharts for charts
* Lucide icons
* local storage for initial persistence

Structure the code cleanly so a backend can be connected later.

Do not require authentication initially.

Use reusable components such as:

```text
NetWorthCard
AccountCard
GoalCard
ProjectionChart
ContributionChart
AssetAllocation
ScenarioComparison
SIPCalculator
CompoundInterestCalculator
PassiveIncomeCalculator
EmergencyFundCard
MilestoneTimeline
ProjectionTable
SimulationControls
InsightCard
```

## Navigation

Desktop sidebar:

**Overview**
**Accounts**
**Goals**
**Investments**
**Projections**
**Passive Income**
**Calculators**
**Settings**

Mobile:

bottom navigation for the primary sections.

## Homepage hierarchy

The homepage should prioritize:

1. Current Net Worth
2. ₹1Cr Goal Progress
3. Projected Net Worth after 3 years
4. Required Monthly Investment
5. Monthly Wealth Contribution
6. Wealth Growth Chart
7. Asset Allocation
8. Account Balances
9. Milestones
10. Insights

The page should answer within a few seconds:

**How much do I have?**

**How much am I investing?**

**Where will I be in 3 years?**

**Will I reach ₹1Cr?**

**If not, what exactly must I change?**

## Important financial UX requirements

Never describe projected returns as guaranteed.

Always distinguish:

* balance
* contribution
* interest/return
* projected return
* withdrawal
* net worth
* liquid net worth
* retirement assets

Keep PF visible in net worth but visually indicate that it is retirement-oriented and less liquid than bank savings.

Include a disclaimer:

> Projections are illustrative estimates based on user-selected assumptions. Actual investment returns, taxation, inflation, and regulatory rules may differ.

The final product should feel like a **personal wealth operating system focused on planning and decision-making**, rather than merely an SIP calculator.
