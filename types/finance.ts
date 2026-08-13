export type AccountType =
  | "bank"
  | "fd"
  | "epf"
  | "ppf"
  | "mutual-fund"
  | "equity"
  | "debt"
  | "gold"
  | "nps"
  | "cash"
  | "other";

export interface EpfDetails {
  employeeBalance: number;
  employerBalance: number;
  monthlyEmployeeContribution: number;
  monthlyEmployerContribution: number;
  monthlyEpsContribution: number;
  pfAnnualRate: number;
}

export interface FinancialAccount {
  id: string;
  name: string;
  type: AccountType;
  institution?: string;
  balance: number;
  annualReturn?: number;
  monthlyContribution?: number;
  liquid: boolean;
  taxable: boolean;
  includeInNetWorth: boolean;
  includeInGoalProjection: boolean;
  epf?: EpfDetails;
  createdAt: string;
  updatedAt: string;
}

export interface InvestmentGoal {
  id: string;
  name: string;
  targetAmount: number;
  targetDate: string;
  currentAmount: number;
  monthlyContribution: number;
  assumedAnnualReturn: number;
  createdAt: string;
  updatedAt: string;
}

export interface SimulationSettings {
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlySip: number;
  annualSalaryGrowth: number;
  annualSipGrowth: number;
  investmentReturn: number;
  pfMonthlyContribution: number;
  pfAnnualRate: number;
  inflation: number;
  taxRate: number;
  targetAmount: number;
  targetDurationMonths: number;
  emergencyFundMonths: number;
  emergencyFundExcluded: boolean;
}

export type AllocationPreset = "conservative" | "balanced" | "growth" | "aggressive" | "custom";

export interface AllocationTarget {
  equity: number;
  debt: number;
  gold: number;
  preset: AllocationPreset;
}

export type LiabilityType =
  | "home_loan"
  | "car_loan"
  | "personal_loan"
  | "education_loan"
  | "other";

export interface LoanLiability {
  id: string;
  name: string;
  type: LiabilityType;
  institution?: string;
  monthlyEmi: number;
  outstandingPrincipal: number;
  interestRate?: number;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
}

export type IncomeCategory = "salary" | "freelance" | "passive";
export type IncomePayType = "fixed" | "hourly" | "portfolio-linked";

export interface IncomeSource {
  id: string;
  name: string;
  category: IncomeCategory;
  payType: IncomePayType;
  fixedMonthlyAmount?: number;
  hourlyRate?: number;
  hoursPerMonth?: number;
  annualGrowthRate: number;
  portfolioWithdrawalRatePct?: number;
  createdAt: string;
  updatedAt: string;
}

export interface SalaryRevision {
  date: string;
  monthlySalary: number;
}

export interface CareerEntry {
  id: string;
  company: string;
  startDate: string;
  endDate?: string;
  startingMonthlySalary: number;
  revisions: SalaryRevision[];
  createdAt: string;
  updatedAt: string;
}
