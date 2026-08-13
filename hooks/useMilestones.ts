import * as React from "react";
import { solveMilestones, type MilestoneResult } from "@/lib/calculations/milestones";
import { DEFAULT_PF_ANNUAL_RATE, MILESTONE_AMOUNTS } from "@/lib/constants";
import { usePortfolioState } from "./usePortfolioState";
import { useSimulationState } from "./useSimulationState";

export function useMilestones(): MilestoneResult[] {
  const goalProjectionAssets = usePortfolioState("goalProjectionAssets");
  const epfAccount = usePortfolioState("epfAccount");
  const monthlySip = useSimulationState("monthlySip");
  const investmentReturn = useSimulationState("investmentReturn");
  const pfMonthlyContribution = useSimulationState("pfMonthlyContribution");
  const pfAnnualRate = useSimulationState("pfAnnualRate");
  const targetDurationMonths = useSimulationState("targetDurationMonths");

  return React.useMemo(() => {
    const pfBalance = epfAccount?.balance ?? 0;
    const investedAmount = Math.max(0, goalProjectionAssets - pfBalance);

    return solveMilestones(
      MILESTONE_AMOUNTS,
      {
        currentInvestedAmount: investedAmount,
        monthlySip,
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
      targetDurationMonths,
    );
  }, [
    goalProjectionAssets,
    epfAccount,
    monthlySip,
    investmentReturn,
    pfMonthlyContribution,
    pfAnnualRate,
    targetDurationMonths,
  ]);
}
