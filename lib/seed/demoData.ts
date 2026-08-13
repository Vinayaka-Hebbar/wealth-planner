import { DEFAULT_PF_ANNUAL_RATE } from "@/lib/constants";
import type { AllocationTarget, FinancialAccount, InvestmentGoal, SimulationSettings } from "@/types/finance";

const SEED_DATE = new Date().toISOString();

export const demoAccounts: FinancialAccount[] = [
  {
    id: "seed-bank",
    name: "Primary Savings Account",
    type: "bank",
    institution: "Bank",
    balance: 1_700_000,
    liquid: true,
    taxable: true,
    includeInNetWorth: true,
    includeInGoalProjection: true,
    createdAt: SEED_DATE,
    updatedAt: SEED_DATE,
  },
  {
    id: "seed-epf",
    name: "EPF Account",
    type: "epf",
    institution: "EPFO",
    balance: 218_561,
    liquid: false,
    taxable: false,
    includeInNetWorth: true,
    includeInGoalProjection: true,
    epf: {
      employeeBalance: 146_463,
      employerBalance: 72_098,
      monthlyEmployeeContribution: 8_500,
      monthlyEmployerContribution: 7_250,
      monthlyEpsContribution: 1_250,
      pfAnnualRate: DEFAULT_PF_ANNUAL_RATE,
    },
    createdAt: SEED_DATE,
    updatedAt: SEED_DATE,
  },
];

const demoTotalCurrentAssets = demoAccounts.reduce((sum, a) => sum + a.balance, 0);

export const demoGoal: InvestmentGoal = {
  id: "seed-goal-1cr",
  name: "₹1 Crore Goal",
  targetAmount: 10_000_000,
  targetDate: new Date(
    new Date().getFullYear(),
    new Date().getMonth() + 36,
    new Date().getDate(),
  ).toISOString(),
  currentAmount: demoTotalCurrentAssets,
  monthlyContribution: 100_000,
  assumedAnnualReturn: 10,
  createdAt: SEED_DATE,
  updatedAt: SEED_DATE,
};

export const demoSettings: SimulationSettings = {
  monthlyIncome: 150_000,
  monthlyExpenses: 50_000,
  monthlySip: 100_000,
  annualSalaryGrowth: 0,
  annualSipGrowth: 0,
  investmentReturn: 10,
  pfMonthlyContribution: 15_750,
  pfAnnualRate: DEFAULT_PF_ANNUAL_RATE,
  inflation: 6,
  taxRate: 0,
  targetAmount: 10_000_000,
  targetDurationMonths: 36,
  emergencyFundMonths: 9,
  emergencyFundExcluded: false,
};

export const demoAllocation: AllocationTarget = {
  equity: 60,
  debt: 30,
  gold: 10,
  preset: "balanced",
};
