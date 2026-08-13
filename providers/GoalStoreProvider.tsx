"use client";

import * as React from "react";
import { GoalStoreContext } from "@/contexts/GoalStoreContext";
import { useDebouncedPersistence } from "@/hooks/useDebouncedPersistence";
import { saveGoals } from "@/lib/db/goals.actions";
import { GoalStore } from "@/stores/goal/GoalStore";
import type { InvestmentGoal } from "@/types/finance";

export interface GoalStoreProviderProps {
  children: React.ReactNode;
  initialGoals: InvestmentGoal[];
}

export function GoalStoreProvider({ children, initialGoals }: GoalStoreProviderProps) {
  const [store] = React.useState(
    () => new GoalStore({ goals: initialGoals, hydrated: true }),
  );
  const hydrated = store.useState("hydrated");

  useDebouncedPersistence<InvestmentGoal[]>(store, "goals", saveGoals, hydrated);

  return <GoalStoreContext.Provider value={store}>{children}</GoalStoreContext.Provider>;
}
