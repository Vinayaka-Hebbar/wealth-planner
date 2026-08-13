export const DEFAULT_PF_ANNUAL_RATE = 8.25;

export const GOAL_STATUS_THRESHOLDS = {
  onTrack: 95,
  needsAdjustment: 70,
} as const;

export const MILESTONE_AMOUNTS = [
  2_500_000, 5_000_000, 7_500_000, 10_000_000, 12_500_000, 15_000_000, 20_000_000,
];

export const RETURN_SCENARIOS = [
  { key: "conservative", label: "Conservative", rate: 8 },
  { key: "expected", label: "Expected / Planning Case", rate: 10 },
  { key: "optimistic", label: "Optimistic", rate: 12 },
  { key: "highRisk", label: "High Risk", rate: 15 },
] as const;

export const HIGH_RISK_RETURN_RATE = 15;

export const SIP_STEP_UP_OPTIONS = [0, 5, 10, 15] as const;

export const WITHDRAWAL_RATE_OPTIONS = [3, 4, 5, 6, 8] as const;

export const PASSIVE_INCOME_CORPUS_PRESETS = [
  5_000_000, 7_500_000, 10_000_000, 15_000_000,
];

export const EMERGENCY_FUND_MONTH_OPTIONS = [3, 6, 9, 12] as const;

export const DEFAULT_EMERGENCY_FUND_MONTHS = 9;

export const ALLOCATION_PRESETS: Record<
  "conservative" | "balanced" | "growth" | "aggressive",
  { equity: number; debt: number; gold: number }
> = {
  conservative: { equity: 30, debt: 60, gold: 10 },
  balanced: { equity: 60, debt: 30, gold: 10 },
  growth: { equity: 75, debt: 15, gold: 10 },
  aggressive: { equity: 90, debt: 5, gold: 5 },
};

export const ASSUMED_ASSET_RETURNS = {
  equity: 12,
  debt: 7,
  gold: 8,
} as const;

export const DISCLAIMER_TEXT =
  "Projections are illustrative estimates based on user-selected assumptions. Actual investment returns, taxation, inflation, and regulatory rules may differ.";

export const ACCOUNT_TYPE_LABELS: Record<string, string> = {
  bank: "Savings Account",
  fd: "Fixed Deposit",
  epf: "EPF",
  ppf: "PPF",
  "mutual-fund": "Mutual Fund",
  equity: "Equity",
  debt: "Debt Fund",
  gold: "Gold",
  nps: "NPS",
  cash: "Cash",
  other: "Other",
};

export const LIABILITY_TYPE_LABELS: Record<string, string> = {
  home_loan: "Home Loan",
  car_loan: "Car Loan",
  personal_loan: "Personal Loan",
  education_loan: "Education Loan",
  other: "Other Loan",
};

export const INCOME_CATEGORY_LABELS: Record<string, string> = {
  salary: "Salary",
  freelance: "Freelance",
  passive: "Passive Income",
};

export const INCOME_PAY_TYPE_LABELS: Record<string, string> = {
  fixed: "Fixed monthly amount",
  hourly: "Hourly rate",
  "portfolio-linked": "Auto-calculated from portfolio",
};

export const INCOME_PAY_TYPES_BY_CATEGORY: Record<string, string[]> = {
  salary: ["fixed", "hourly"],
  freelance: ["fixed", "hourly"],
  passive: ["fixed", "portfolio-linked"],
};
