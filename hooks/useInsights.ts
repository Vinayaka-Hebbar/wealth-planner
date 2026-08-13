import * as React from "react";
import { generateInsights, type Insight } from "@/lib/calculations/insights";
import { usePortfolioState } from "./usePortfolioState";
import { useProjectionState } from "./useProjectionState";
import { useSimulationState } from "./useSimulationState";
import { useGoalProjection } from "./useGoalProjection";

export function useInsights(): Insight[] {
  const series = useProjectionState("series");
  const goalProjectionAssets = usePortfolioState("goalProjectionAssets");
  const monthlyIncome = useSimulationState("monthlyIncome");
  const monthlySip = useSimulationState("monthlySip");
  const goal = useGoalProjection();

  return React.useMemo(() => {
    const finalRow = series[series.length - 1];
    const contributedDuringHorizon = series.reduce(
      (sum, row) => sum + row.investedContribution + row.pfContribution,
      0,
    );
    const totalContributions = goalProjectionAssets + contributedDuringHorizon;
    const investmentGains = finalRow ? finalRow.endingBalance - totalContributions : 0;

    return generateInsights({
      monthlyIncome,
      monthlySip,
      totalContributions,
      investmentGains,
      pfCorpus: goal.pfCorpus,
      goal,
    });
  }, [series, goalProjectionAssets, monthlyIncome, monthlySip, goal]);
}
