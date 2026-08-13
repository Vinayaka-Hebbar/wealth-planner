import type { IncomeSource } from "@/types/finance";
import { useIncomeStore } from "./useIncomeStore";

interface IncomeStateMap {
  incomeSources: IncomeSource[];
  hydrated: boolean;
}

export function useIncomeState<K extends keyof IncomeStateMap>(key: K): IncomeStateMap[K] {
  const store = useIncomeStore();
  return (store.useState as (key: K) => IncomeStateMap[K])(key);
}
