import { formatINRCompact } from "@/lib/format/currency";
import { buildProjectionSeries, type ProjectionSeriesInput } from "./projection-series";

export interface MilestoneResult {
  amount: number;
  label: string;
  estimatedDate?: string;
  estimatedMonthsFromNow?: number;
  achieved: boolean;
}

/**
 * Computes dynamic milestone amounts dynamically relative to current net worth,
 * monthly savings capacity, and target amount.
 */
export function getDynamicMilestoneAmounts(
  targetAmount: number,
  monthlySavings = 0,
  currentAmount = 0,
): number[] {
  const milestoneSet = new Set<number>();

  if (targetAmount > 0) {
    milestoneSet.add(targetAmount);
  }

  // Intermediate milestones between currentAmount and targetAmount
  const remainingGap = targetAmount - currentAmount;
  if (remainingGap > 0) {
    [0.25, 0.5, 0.75].forEach((pct) => {
      const step = roundToCleanMilestone(currentAmount + remainingGap * pct);
      if (step > currentAmount) {
        milestoneSet.add(step);
      }
    });
  } else {
    // If target is already reached, generate steps below target
    [0.25, 0.5, 0.75].forEach((pct) => {
      const step = roundToCleanMilestone(targetAmount * pct);
      if (step > 0) milestoneSet.add(step);
    });
  }

  // Savings accumulation milestones based on monthly savings rate
  if (monthlySavings > 0) {
    [6, 12, 24].forEach((months) => {
      const savingsStep = roundToCleanMilestone(currentAmount + monthlySavings * months);
      if (savingsStep > currentAmount) {
        milestoneSet.add(savingsStep);
      }
    });
  }

  // Future milestones beyond targetAmount
  if (targetAmount > 0) {
    [1.5, 2.0, 3.0, 5.0, 10.0].forEach((multiplier) => {
      milestoneSet.add(roundToCleanMilestone(targetAmount * multiplier));
    });
  }

  const sorted = Array.from(milestoneSet).sort((a, b) => a - b);

  // Keep milestones starting from near or above current balance
  const futureOrTarget = sorted.filter((amt) => amt >= currentAmount * 0.9 || amt === targetAmount);

  if (futureOrTarget.length >= 7) {
    return futureOrTarget.slice(0, 7);
  }

  return sorted.slice(0, 7);
}

function roundToCleanMilestone(val: number): number {
  if (val >= 10_000_000) return Math.round(val / 2_500_000) * 2_500_000;
  if (val >= 1_000_000) return Math.round(val / 250_000) * 250_000;
  if (val >= 100_000) return Math.round(val / 25_000) * 25_000;
  return Math.round(val / 5_000) * 5_000;
}

/**
 * Finds, for each milestone amount, the first projected month the combined
 * (invested + liquid bank + PF) corpus crosses it, by walking a single shared projection series.
 */
export function solveMilestones(
  milestoneAmounts: number[],
  input: Omit<ProjectionSeriesInput, "months" | "targetAmount">,
  maxMonths = 240,
): MilestoneResult[] {
  const series = buildProjectionSeries({
    ...input,
    months: maxMonths,
    targetAmount: 0,
  });

  const currentAmount =
    input.currentInvestedAmount +
    (input.currentBankAmount ?? 0) +
    input.pf.employeeBalance +
    input.pf.employerBalance;

  return milestoneAmounts.map((amount) => {
    const label = formatMilestoneLabel(amount);

    if (currentAmount >= amount) {
      return { amount, label, achieved: true };
    }

    const row = series.find((r) => r.endingBalance >= amount);

    if (!row) {
      return { amount, label, achieved: false };
    }

    return {
      amount,
      label,
      achieved: false,
      estimatedMonthsFromNow: row.month,
      estimatedDate: row.date,
    };
  });
}

function formatMilestoneLabel(amount: number): string {
  if (amount >= 10_000_000) {
    const crore = amount / 10_000_000;
    return `₹${crore % 1 === 0 ? crore.toFixed(0) : crore.toFixed(2)}Cr`;
  }
  if (amount >= 100_000) {
    const lakh = amount / 100_000;
    return `₹${lakh % 1 === 0 ? lakh.toFixed(0) : lakh.toFixed(2)}L`;
  }
  return formatINRCompact(amount);
}
