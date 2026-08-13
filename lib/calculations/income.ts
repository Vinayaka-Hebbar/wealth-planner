import type { IncomeCategory, IncomeSource } from "@/types/finance";
import { monthlyWithdrawal } from "./passive-income";

export function monthlyAmountForSource(source: IncomeSource, currentNetWorth = 0): number {
  if (source.payType === "portfolio-linked") {
    return monthlyWithdrawal(currentNetWorth, source.portfolioWithdrawalRatePct ?? 0);
  }
  if (source.payType === "hourly") {
    return (source.hourlyRate ?? 0) * (source.hoursPerMonth ?? 0);
  }
  return source.fixedMonthlyAmount ?? 0;
}

export function totalMonthlyIncome(sources: IncomeSource[], netWorth: number): number {
  return sources.reduce((sum, s) => sum + monthlyAmountForSource(s, netWorth), 0);
}

/** Portfolio-linked sources aren't grown this way since their amount already tracks net worth live. */
export function projectedMonthlyAmountAtYear(source: IncomeSource, netWorth: number, year: number): number {
  const base = monthlyAmountForSource(source, netWorth);
  if (source.payType === "portfolio-linked") return base;
  return base * Math.pow(1 + source.annualGrowthRate / 100, year - 1);
}

export function totalByCategory(sources: IncomeSource[], netWorth: number): Partial<Record<IncomeCategory, number>> {
  const totals: Partial<Record<IncomeCategory, number>> = {};
  for (const s of sources) {
    totals[s.category] = (totals[s.category] ?? 0) + monthlyAmountForSource(s, netWorth);
  }
  return totals;
}
