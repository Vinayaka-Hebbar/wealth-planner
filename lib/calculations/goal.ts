import { GOAL_STATUS_THRESHOLDS } from "@/lib/constants";
import { fvLumpSum, fvRecurringSip } from "./compound";
import { pfBalanceAtMonth, type PfProjectionInput } from "./pf";

export type GoalStatus = "on-track" | "needs-adjustment" | "at-risk";

export interface GoalProjectionInput {
  currentAmount: number;
  monthlyContribution: number;
  annualReturnPct: number;
  pf: PfProjectionInput;
  months: number;
}

export interface GoalProjectionResult {
  expectedCorpus: number;
  investedCorpus: number;
  pfCorpus: number;
  targetAmount: number;
  shortfall: number;
  percentComplete: number;
  status: GoalStatus;
}

/** Falls back to unallocated income (income − expenses) when no explicit SIP is set. */
export function effectiveMonthlyContribution(
  monthlyIncome: number,
  monthlyExpenses: number,
  monthlySip: number,
): number {
  const unallocatedSavings = Math.max(0, monthlyIncome - monthlyExpenses);
  return monthlySip > 0 ? monthlySip : unallocatedSavings;
}

/** Maps projected-corpus / target-amount ratio to a goal status band (see GOAL_STATUS_THRESHOLDS). */
export function goalStatusFromRatio(ratioPct: number): GoalStatus {
  if (ratioPct >= GOAL_STATUS_THRESHOLDS.onTrack) return "on-track";
  if (ratioPct >= GOAL_STATUS_THRESHOLDS.needsAdjustment) return "needs-adjustment";
  return "at-risk";
}

/**
 * Projects a goal's expected corpus at `input.months`, combining the invested
 * (non-PF) assets and the PF balance, each grown at its own rate.
 */
export function projectGoal(
  input: GoalProjectionInput,
  targetAmount: number,
): GoalProjectionResult {
  const investedCorpus =
    fvLumpSum(input.currentAmount, input.annualReturnPct, input.months) +
    fvRecurringSip({
      monthlySip: input.monthlyContribution,
      annualRatePct: input.annualReturnPct,
      months: input.months,
    });

  const pfCorpus = pfBalanceAtMonth(input.pf, input.months);
  const expectedCorpus = investedCorpus + pfCorpus;
  const shortfall = Math.max(0, targetAmount - expectedCorpus);
  const ratioPct = targetAmount > 0 ? (expectedCorpus / targetAmount) * 100 : 100;

  return {
    expectedCorpus,
    investedCorpus,
    pfCorpus,
    targetAmount,
    shortfall,
    percentComplete: targetAmount > 0 ? (input.currentAmount / targetAmount) * 100 : 0,
    status: goalStatusFromRatio(ratioPct),
  };
}

export interface RequiredMonthlyContributionInput {
  targetAmount: number;
  currentAmount: number;
  months: number;
  annualReturnPct: number;
  existingRecurringFv: number;
}

/** Additional monthly SIP required, on top of anything already accounted for via existingRecurringFv (e.g. PF). */
export function requiredMonthlyContribution({
  targetAmount,
  currentAmount,
  months,
  annualReturnPct,
  existingRecurringFv,
}: RequiredMonthlyContributionInput): number {
  const lumpSumFv = fvLumpSum(currentAmount, annualReturnPct, months);
  const remaining = targetAmount - lumpSumFv - existingRecurringFv;

  if (remaining <= 0) return 0;

  const fvOfOneRupeeSip = fvRecurringSip({
    monthlySip: 1,
    annualRatePct: annualReturnPct,
    months,
  });

  if (fvOfOneRupeeSip <= 0) return 0;

  return remaining / fvOfOneRupeeSip;
}

export interface RequiredAnnualReturnInput {
  targetAmount: number;
  currentAmount: number;
  monthlyContribution: number;
  months: number;
}

/** Binary search for the annual return needed to hit targetAmount. Returns null if unreachable within 0-40%. */
export function requiredAnnualReturn({
  targetAmount,
  currentAmount,
  monthlyContribution,
  months,
}: RequiredAnnualReturnInput): number | null {
  const corpusAt = (rate: number) =>
    fvLumpSum(currentAmount, rate, months) +
    fvRecurringSip({ monthlySip: monthlyContribution, annualRatePct: rate, months });

  let low = 0;
  let high = 40;

  if (corpusAt(high) < targetAmount) return null;
  if (corpusAt(low) >= targetAmount) return 0;

  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    if (corpusAt(mid) >= targetAmount) {
      high = mid;
    } else {
      low = mid;
    }
  }

  return high;
}
