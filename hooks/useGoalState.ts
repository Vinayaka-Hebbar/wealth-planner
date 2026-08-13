import type { InvestmentGoal } from "@/types/finance";
import { useGoalStore } from "./useGoalStore";

interface GoalStateMap {
  goals: InvestmentGoal[];
  hydrated: boolean;
  activeGoalId: string | null;
  activeGoal: InvestmentGoal | undefined;
}

export function useGoalState<K extends keyof GoalStateMap>(key: K): GoalStateMap[K] {
  const store = useGoalStore();
  return (store.useState as (key: K) => GoalStateMap[K])(key);
}
