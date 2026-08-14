import { addMonthsIso } from "@/lib/format/date";
import type { LoanLiability } from "@/types/finance";
import { monthlyRateFromAnnual } from "./compound";
import { type PfProjectionInput } from "./pf";
import type { ProjectionMonthRow } from "./types";

export interface ProjectionSeriesInput {
  currentInvestedAmount: number;
  currentBankAmount?: number;
  monthlySip: number;
  monthlySavingsCapacity?: number;
  explicitSip?: number;
  annualReturnPct: number;
  annualSipStepUpPct: number;
  pf: PfProjectionInput;
  months: number;
  targetAmount: number;
  startDate: string;
  liabilities?: LoanLiability[];
}

/**
 * Single source of truth for the month-by-month projection: invested assets,
 * liquid bank savings, and PF grow independently, feeding the goal chart, table,
 * milestones, and contribution calendar.
 */
export function buildProjectionSeries({
  currentInvestedAmount,
  currentBankAmount = 0,
  monthlySip,
  monthlySavingsCapacity,
  explicitSip,
  annualReturnPct,
  annualSipStepUpPct,
  pf,
  months,
  targetAmount,
  startDate,
  liabilities = [],
}: ProjectionSeriesInput): ProjectionMonthRow[] {
  const investedRate = monthlyRateFromAnnual(annualReturnPct);
  const pfRate = monthlyRateFromAnnual(pf.pfAnnualRate);
  const pfMonthlyContribution = pf.monthlyEmployeeContribution + pf.monthlyEmployerContribution;

  const rows: ProjectionMonthRow[] = [];

  let investedBalance = currentInvestedAmount;
  let savingsBalance = currentBankAmount;
  let pfBalance = pf.employeeBalance + pf.employerBalance;

  const configuredExplicitSip = explicitSip ?? (monthlySip > 0 ? monthlySip : 0);
  let currentSip = configuredExplicitSip;

  const totalMonthlySavings = monthlySavingsCapacity ?? Math.max(monthlySip, currentSip);

  for (let month = 1; month <= months; month++) {
    if (month > 1 && (month - 1) % 12 === 0) {
      currentSip = currentSip * (1 + annualSipStepUpPct / 100);
    }

    const date = addMonthsIso(startDate, month);
    const activeEmiBurden = liabilities
      .filter((l) => l.startDate <= date && date <= l.endDate)
      .reduce((sum, l) => sum + l.monthlyEmi, 0);

    const totalAvailable = Math.max(0, totalMonthlySavings - activeEmiBurden);
    const sipContrib = Math.min(currentSip, totalAvailable);
    const savingsContrib = Math.max(0, totalAvailable - sipContrib);

    const startingBalance = investedBalance + savingsBalance + pfBalance;

    // Only actual invested market equity capital earns market investment return
    const investedReturn = investedBalance * investedRate;
    investedBalance = investedBalance + investedReturn + sipContrib;

    // Unallocated bank savings accumulates as cash balance without market equity return
    savingsBalance = savingsBalance + savingsContrib;

    const pfInterest = pfBalance * pfRate;
    pfBalance = pfBalance + pfInterest + pfMonthlyContribution;

    const endingBalance = investedBalance + savingsBalance + pfBalance;

    rows.push({
      month,
      date: addMonthsIso(startDate, month),
      startingBalance,
      sipContribution: sipContrib,
      savingsContribution: savingsContrib,
      investedContribution: sipContrib + savingsContrib,
      investedReturn,
      investedBalance: investedBalance + savingsBalance,
      pfContribution: pfMonthlyContribution,
      pfInterest,
      pfBalance,
      endingBalance,
      targetCompletionPct: targetAmount > 0 ? (endingBalance / targetAmount) * 100 : 0,
    });
  }

  return rows;
}
