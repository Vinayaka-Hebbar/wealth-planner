import * as React from "react";
import { effectiveMonthlyContribution, goalStatusFromRatio, type GoalProjectionResult } from "@/lib/calculations/goal";
import { buildProjectionSeries } from "@/lib/calculations/projection-series";
import { DEFAULT_PF_ANNUAL_RATE } from "@/lib/constants";
import { useLiabilityState } from "./useLiabilityState";
import { usePortfolioState } from "./usePortfolioState";
import { useSimulationState } from "./useSimulationState";

export interface GoalProjectionWithInputs extends GoalProjectionResult {
  investedAmount: number;
  effectiveMonthlyContribution: number;
}

export function useGoalProjection(): GoalProjectionWithInputs {
  const goalProjectionAssets = usePortfolioState("goalProjectionAssets");
  const epfAccount = usePortfolioState("epfAccount");
  const liabilities = useLiabilityState("liabilities");
  const monthlyIncome = useSimulationState("monthlyIncome");
  const monthlyExpenses = useSimulationState("monthlyExpenses");
  const monthlySip = useSimulationState("monthlySip");
  const investmentReturn = useSimulationState("investmentReturn");
  const targetAmount = useSimulationState("targetAmount");
  const targetDurationMonths = useSimulationState("targetDurationMonths");
  const pfMonthlyContribution = useSimulationState("pfMonthlyContribution");
  const pfAnnualRate = useSimulationState("pfAnnualRate");

  const startDate = React.useState(() => new Date().toISOString())[0];

  return React.useMemo(() => {
    const pfBalance = epfAccount?.balance ?? 0;
    const investedAmount = Math.max(0, goalProjectionAssets - pfBalance);

    const effective = effectiveMonthlyContribution(monthlyIncome, monthlyExpenses, monthlySip);

    // Same buildProjectionSeries as Milestones/Projections, so liability EMI burden applies consistently.
    const series = buildProjectionSeries({
      currentInvestedAmount: investedAmount,
      monthlySip: effective,
      annualReturnPct: investmentReturn,
      annualSipStepUpPct: 0,
      pf: {
        employeeBalance: epfAccount?.epf?.employeeBalance ?? 0,
        employerBalance: epfAccount?.epf?.employerBalance ?? 0,
        monthlyEmployeeContribution: epfAccount?.epf?.monthlyEmployeeContribution ?? pfMonthlyContribution,
        monthlyEmployerContribution: epfAccount?.epf?.monthlyEmployerContribution ?? 0,
        pfAnnualRate: epfAccount?.epf?.pfAnnualRate ?? pfAnnualRate ?? DEFAULT_PF_ANNUAL_RATE,
        months: targetDurationMonths,
      },
      months: targetDurationMonths,
      targetAmount,
      startDate,
      liabilities,
    });

    const finalRow = series[series.length - 1];
    const expectedCorpus = finalRow?.endingBalance ?? investedAmount + pfBalance;
    const investedCorpus = finalRow?.investedBalance ?? investedAmount;
    const pfCorpus = finalRow?.pfBalance ?? pfBalance;
    const shortfall = Math.max(0, targetAmount - expectedCorpus);
    const ratioPct = targetAmount > 0 ? (expectedCorpus / targetAmount) * 100 : 100;

    return {
      expectedCorpus,
      investedCorpus,
      pfCorpus,
      targetAmount,
      shortfall,
      percentComplete: targetAmount > 0 ? (investedAmount / targetAmount) * 100 : 0,
      status: goalStatusFromRatio(ratioPct),
      investedAmount,
      effectiveMonthlyContribution: effective,
    };
  }, [
    goalProjectionAssets,
    epfAccount,
    liabilities,
    monthlyIncome,
    monthlyExpenses,
    monthlySip,
    investmentReturn,
    targetAmount,
    targetDurationMonths,
    pfMonthlyContribution,
    pfAnnualRate,
    startDate,
  ]);
}
