import * as React from "react";
import { effectiveMonthlyContribution } from "@/lib/calculations/goal";
import { getDynamicMilestoneAmounts, solveMilestones, type MilestoneResult } from "@/lib/calculations/milestones";
import { DEFAULT_PF_ANNUAL_RATE } from "@/lib/constants";
import { usePortfolioState } from "./usePortfolioState";
import { useSimulationState } from "./useSimulationState";

export function useMilestones(): MilestoneResult[] {
  const goalProjectionAssets = usePortfolioState("goalProjectionAssets");
  const epfAccount = usePortfolioState("epfAccount");
  const monthlyIncome = useSimulationState("monthlyIncome");
  const monthlyExpenses = useSimulationState("monthlyExpenses");
  const monthlySip = useSimulationState("monthlySip");
  const investmentReturn = useSimulationState("investmentReturn");
  const pfMonthlyContribution = useSimulationState("pfMonthlyContribution");
  const pfAnnualRate = useSimulationState("pfAnnualRate");
  const targetDurationMonths = useSimulationState("targetDurationMonths");
  const targetAmount = useSimulationState("targetAmount");

  return React.useMemo(() => {
    const pfBalance = epfAccount?.balance ?? 0;
    const investedAmount = Math.max(0, goalProjectionAssets - pfBalance);

    const effectiveMonthlySip = effectiveMonthlyContribution(monthlyIncome, monthlyExpenses, monthlySip);

    const milestoneAmounts = getDynamicMilestoneAmounts(
      targetAmount,
      effectiveMonthlySip,
      goalProjectionAssets,
    );

    return solveMilestones(
      milestoneAmounts,
      {
        currentInvestedAmount: investedAmount,
        monthlySip: effectiveMonthlySip,
        annualReturnPct: investmentReturn,
        annualSipStepUpPct: 0,
        pf: {
          employeeBalance: epfAccount?.epf?.employeeBalance ?? 0,
          employerBalance: epfAccount?.epf?.employerBalance ?? 0,
          monthlyEmployeeContribution:
            epfAccount?.epf?.monthlyEmployeeContribution ?? pfMonthlyContribution,
          monthlyEmployerContribution: epfAccount?.epf?.monthlyEmployerContribution ?? 0,
          pfAnnualRate: epfAccount?.epf?.pfAnnualRate ?? pfAnnualRate ?? DEFAULT_PF_ANNUAL_RATE,
          months: targetDurationMonths,
        },
        startDate: new Date().toISOString(),
      },
      Math.max(240, targetDurationMonths),
    );
  }, [
    goalProjectionAssets,
    epfAccount,
    monthlyIncome,
    monthlyExpenses,
    monthlySip,
    investmentReturn,
    pfMonthlyContribution,
    pfAnnualRate,
    targetDurationMonths,
    targetAmount,
  ]);
}
