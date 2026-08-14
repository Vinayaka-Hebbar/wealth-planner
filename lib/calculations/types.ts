export interface ProjectionMonthRow {
  month: number;
  date: string;
  startingBalance: number;
  sipContribution: number;
  savingsContribution: number;
  investedContribution: number;
  investedReturn: number;
  investedBalance: number;
  pfContribution: number;
  pfInterest: number;
  pfBalance: number;
  endingBalance: number;
  targetCompletionPct: number;
}

export interface ScenarioInput {
  key: string;
  label: string;
  monthlyContribution: number;
  annualReturnPct: number;
}

export interface ScenarioOutput {
  key: string;
  label: string;
  totalContributions: number;
  investmentGains: number;
  pfValue: number;
  finalCorpus: number;
  targetGap: number;
  achievementMonth: number | null;
}
