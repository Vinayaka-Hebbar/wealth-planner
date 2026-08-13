import type { SimulationSettings } from "@/types/finance";
import { useSimulationStore } from "./useSimulationStore";

interface SimulationStateMap {
  settings: SimulationSettings;
  hydrated: boolean;
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlySip: number;
  investmentReturn: number;
  pfMonthlyContribution: number;
  pfAnnualRate: number;
  targetAmount: number;
  targetDurationMonths: number;
  emergencyFundMonths: number;
  emergencyFundExcluded: boolean;
  savingsRate: number;
}

export function useSimulationState<K extends keyof SimulationStateMap>(key: K): SimulationStateMap[K] {
  const store = useSimulationStore();
  return (store.useState as (key: K) => SimulationStateMap[K])(key);
}
