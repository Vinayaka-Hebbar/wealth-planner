"use client";

import * as React from "react";
import { useIncomeState } from "@/hooks/useIncomeState";
import { usePortfolioState } from "@/hooks/usePortfolioState";
import { useSimulationState } from "@/hooks/useSimulationState";
import { useSimulationStore } from "@/hooks/useSimulationStore";
import { totalMonthlyIncome } from "@/lib/calculations/income";

/** Keeps SimulationSettings.monthlyIncome equal to the sum of Income Sources once any exist. */
export function IncomeSettingsSync() {
  const simulationStore = useSimulationStore();
  const incomeSources = useIncomeState("incomeSources");
  const netWorth = usePortfolioState("netWorth");
  const monthlyIncome = useSimulationState("monthlyIncome");

  React.useEffect(() => {
    if (incomeSources.length === 0) return;
    const total = totalMonthlyIncome(incomeSources, netWorth);
    if (total !== monthlyIncome) {
      simulationStore.updateAssumption("monthlyIncome", total);
    }
  }, [incomeSources, netWorth, monthlyIncome, simulationStore]);

  return null;
}
