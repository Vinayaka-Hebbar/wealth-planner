import { buildProjectionSeries, type ProjectionSeriesInput } from "./projection-series";
import type { PfProjectionInput } from "./pf";
import type { ScenarioInput, ScenarioOutput } from "./types";

export interface ScenarioSharedInput {
  currentInvestedAmount: number;
  pf: PfProjectionInput;
  targetAmount: number;
  months: number;
  startDate: string;
}

/** Runs several contribution/return combinations against the same starting assets and horizon for side-by-side comparison. */
export function buildScenarios(
  scenarios: ScenarioInput[],
  shared: ScenarioSharedInput,
): ScenarioOutput[] {
  return scenarios.map((scenario) => {
    const seriesInput: ProjectionSeriesInput = {
      currentInvestedAmount: shared.currentInvestedAmount,
      monthlySip: scenario.monthlyContribution,
      annualReturnPct: scenario.annualReturnPct,
      annualSipStepUpPct: 0,
      pf: shared.pf,
      months: shared.months,
      targetAmount: shared.targetAmount,
      startDate: shared.startDate,
    };

    const series = buildProjectionSeries(seriesInput);
    const finalRow = series[series.length - 1];

    const totalContributions =
      shared.currentInvestedAmount +
      shared.pf.employeeBalance +
      shared.pf.employerBalance +
      series.reduce((sum, row) => sum + row.investedContribution + row.pfContribution, 0);

    const investmentGains = finalRow.endingBalance - totalContributions;
    const achievementRow = series.find((row) => row.endingBalance >= shared.targetAmount);

    return {
      key: scenario.key,
      label: scenario.label,
      totalContributions,
      investmentGains,
      pfValue: finalRow.pfBalance,
      finalCorpus: finalRow.endingBalance,
      targetGap: Math.max(0, shared.targetAmount - finalRow.endingBalance),
      achievementMonth: achievementRow ? achievementRow.month : null,
    };
  });
}
