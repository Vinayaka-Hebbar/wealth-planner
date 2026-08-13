import * as React from "react";
import { effectiveMonthlyContribution, projectGoal, type GoalProjectionResult } from "@/lib/calculations/goal";
import { DEFAULT_PF_ANNUAL_RATE } from "@/lib/constants";
import { usePortfolioState } from "./usePortfolioState";
import { useSimulationState } from "./useSimulationState";

export interface GoalProjectionWithInputs extends GoalProjectionResult {
  investedAmount: number;
  effectiveMonthlyContribution: number;
}

export function useGoalProjection(): GoalProjectionWithInputs {
  const goalProjectionAssets = usePortfolioState("goalProjectionAssets");
  const epfAccount = usePortfolioState("epfAccount");
  const monthlyIncome = useSimulationState("monthlyIncome");
  const monthlyExpenses = useSimulationState("monthlyExpenses");
  const monthlySip = useSimulationState("monthlySip");
  const investmentReturn = useSimulationState("investmentReturn");
  const targetAmount = useSimulationState("targetAmount");
  const targetDurationMonths = useSimulationState("targetDurationMonths");
  const pfMonthlyContribution = useSimulationState("pfMonthlyContribution");
  const pfAnnualRate = useSimulationState("pfAnnualRate");

  return React.useMemo(() => {
    const pfBalance = epfAccount?.balance ?? 0;
    const investedAmount = Math.max(0, goalProjectionAssets - pfBalance);

    const effective = effectiveMonthlyContribution(monthlyIncome, monthlyExpenses, monthlySip);

    const result = projectGoal(
      {
        currentAmount: investedAmount,
        monthlyContribution: effective,
        annualReturnPct: investmentReturn,
        pf: {
          employeeBalance: epfAccount?.epf?.employeeBalance ?? 0,
          employerBalance: epfAccount?.epf?.employerBalance ?? 0,
          monthlyEmployeeContribution:
            epfAccount?.epf?.monthlyEmployeeContribution ?? pfMonthlyContribution,
          monthlyEmployerContribution: epfAccount?.epf?.monthlyEmployerContribution ?? 0,
          pfAnnualRate: epfAccount?.epf?.pfAnnualRate ?? pfAnnualRate ?? DEFAULT_PF_ANNUAL_RATE,
          months: targetDurationMonths,
        },
        months: targetDurationMonths,
      },
      targetAmount,
    );

    return { ...result, investedAmount, effectiveMonthlyContribution: effective };
  }, [
    goalProjectionAssets,
    epfAccount,
    monthlyIncome,
    monthlyExpenses,
    monthlySip,
    investmentReturn,
    targetAmount,
    targetDurationMonths,
    pfMonthlyContribution,
    pfAnnualRate,
  ]);
}
