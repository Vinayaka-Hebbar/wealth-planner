"use client";

import * as React from "react";
import { ProjectionStoreContext } from "@/contexts/ProjectionStoreContext";
import { effectiveMonthlyContribution } from "@/lib/calculations/goal";
import { buildProjectionSeries } from "@/lib/calculations/projection-series";
import { DEFAULT_PF_ANNUAL_RATE } from "@/lib/constants";
import { useLiabilityState } from "@/hooks/useLiabilityState";
import { usePortfolioState } from "@/hooks/usePortfolioState";
import { useSimulationState } from "@/hooks/useSimulationState";
import { ProjectionStore } from "@/stores/projection/ProjectionStore";

export function ProjectionStoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = React.useState(() => new ProjectionStore());
  const startDate = React.useState(() => new Date().toISOString())[0];

  const accounts = usePortfolioState("accounts");
  const investedGoalAssets = usePortfolioState("investedGoalAssets");
  const bankGoalAssets = usePortfolioState("bankGoalAssets");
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

  React.useEffect(() => {
    const effectiveMonthlySip = effectiveMonthlyContribution(monthlyIncome, monthlyExpenses, monthlySip);
    const savingsCapacity = Math.max(0, monthlyIncome - monthlyExpenses);

    const series = buildProjectionSeries({
      currentInvestedAmount: investedGoalAssets,
      currentBankAmount: bankGoalAssets,
      monthlySip: effectiveMonthlySip,
      monthlySavingsCapacity: savingsCapacity,
      explicitSip: monthlySip,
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
      months: targetDurationMonths,
      targetAmount,
      startDate,
      liabilities,
    });

    store.setSeries(series);
    store.setMonths(targetDurationMonths);
  }, [
    accounts,
    investedGoalAssets,
    bankGoalAssets,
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
    store,
  ]);

  return <ProjectionStoreContext.Provider value={store}>{children}</ProjectionStoreContext.Provider>;
}
