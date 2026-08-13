import { addMonthsIso } from "@/lib/format/date";
import type { LoanLiability } from "@/types/finance";
import { monthlyRateFromAnnual } from "./compound";
import { type PfProjectionInput } from "./pf";
import type { ProjectionMonthRow } from "./types";

export interface ProjectionSeriesInput {
  currentInvestedAmount: number;
  monthlySip: number;
  annualReturnPct: number;
  annualSipStepUpPct: number;
  pf: PfProjectionInput;
  months: number;
  targetAmount: number;
  startDate: string;
  liabilities?: LoanLiability[];
}

/**
 * Single source of truth for the month-by-month projection: invested assets
 * and PF grow independently at their own rates, feeding the goal chart, table,
 * milestones, and contribution calendar.
 */
export function buildProjectionSeries({
  currentInvestedAmount,
  monthlySip,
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
  let pfBalance = pf.employeeBalance + pf.employerBalance;
  let currentSip = monthlySip;

  for (let month = 1; month <= months; month++) {
    if (month > 1 && (month - 1) % 12 === 0) {
      currentSip = currentSip * (1 + annualSipStepUpPct / 100);
    }

    const date = addMonthsIso(startDate, month);
    const activeEmiBurden = liabilities
      .filter((l) => l.startDate <= date && date <= l.endDate)
      .reduce((sum, l) => sum + l.monthlyEmi, 0);

    const effectiveSip = Math.max(0, currentSip - activeEmiBurden);

    const startingBalance = investedBalance + pfBalance;

    const investedReturn = investedBalance * investedRate;
    investedBalance = investedBalance + investedReturn + effectiveSip;

    const pfInterest = pfBalance * pfRate;
    pfBalance = pfBalance + pfInterest + pfMonthlyContribution;

    const endingBalance = investedBalance + pfBalance;

    rows.push({
      month,
      date: addMonthsIso(startDate, month),
      startingBalance,
      investedContribution: currentSip,
      investedReturn,
      investedBalance,
      pfContribution: pfMonthlyContribution,
      pfInterest,
      pfBalance,
      endingBalance,
      targetCompletionPct: targetAmount > 0 ? (endingBalance / targetAmount) * 100 : 0,
    });
  }

  return rows;
}
