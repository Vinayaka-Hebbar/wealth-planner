import { formatINRCompact } from "@/lib/format/currency";
import { buildProjectionSeries, type ProjectionSeriesInput } from "./projection-series";

export interface MilestoneResult {
  amount: number;
  label: string;
  estimatedDate?: string;
  estimatedMonthsFromNow?: number;
  achieved: boolean;
}

export function getDynamicMilestoneAmounts(targetAmount: number, monthlySavings = 0): number[] {
  const minThreshold = monthlySavings > 0 ? monthlySavings * 0.1 : 0;
  const baseMilestones: number[] = [];

  const step25 = Math.round(targetAmount * 0.25);
  const step50 = Math.round(targetAmount * 0.5);
  const step75 = Math.round(targetAmount * 0.75);

  if (targetAmount >= minThreshold) baseMilestones.push(targetAmount);
  if (step25 >= minThreshold) baseMilestones.push(step25);
  if (step50 >= minThreshold) baseMilestones.push(step50);
  if (step75 >= minThreshold) baseMilestones.push(step75);

  const maxScale = Math.max(targetAmount, monthlySavings * 12);
  let futureMilestones: number[] = [];

  if (maxScale >= 50_000_000) {
    futureMilestones = [10_000_000, 25_000_000, 50_000_000, 100_000_000, 250_000_000, 500_000_000, 1_000_000_000];
  } else if (maxScale >= 10_000_000) {
    futureMilestones = [1_000_000, 2_500_000, 5_000_000, 10_000_000, 25_000_000, 50_000_000, 100_000_000];
  } else if (maxScale >= 1_000_000) {
    futureMilestones = [100_000, 250_000, 500_000, 1_000_000, 2_500_000, 5_000_000, 10_000_000];
  } else {
    futureMilestones = [
      Math.max(100_000, monthlySavings * 6),
      Math.max(250_000, monthlySavings * 12),
      Math.max(500_000, monthlySavings * 24),
      1_000_000,
    ];
  }

  const allAmounts = [...baseMilestones, ...futureMilestones];
  return Array.from(new Set(allAmounts.filter((a) => a >= minThreshold)))
    .sort((a, b) => a - b)
    .slice(0, 7);
}

/**
 * Finds, for each milestone amount, the first projected month the combined
 * (invested + PF) corpus crosses it, by walking a single shared projection series.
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
    input.currentInvestedAmount + input.pf.employeeBalance + input.pf.employerBalance;

  const month1Amount = series.length > 0 ? series[0].endingBalance : currentAmount;

  return milestoneAmounts.map((amount) => {
    const label = formatMilestoneLabel(amount);

    if (currentAmount >= amount || month1Amount >= amount) {
      return {
        amount,
        label,
        achieved: true,
        estimatedDate: series[0]?.date,
        estimatedMonthsFromNow: 1,
      };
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
