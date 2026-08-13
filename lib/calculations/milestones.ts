import { buildProjectionSeries, type ProjectionSeriesInput } from "./projection-series";

export interface MilestoneResult {
  amount: number;
  label: string;
  estimatedDate?: string;
  estimatedMonthsFromNow?: number;
  achieved: boolean;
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
  const lakh = amount / 100_000;
  return `₹${lakh % 1 === 0 ? lakh.toFixed(0) : lakh.toFixed(2)}L`;
}
