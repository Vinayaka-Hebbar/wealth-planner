"use client";

import * as React from "react";
import { GoalStoreContext } from "@/contexts/GoalStoreContext";
import { useDebouncedPersistence } from "@/hooks/useDebouncedPersistence";
import { getGoals, saveGoals } from "@/lib/db/goals.actions";
import { GoalStore } from "@/stores/goal/GoalStore";
import type { InvestmentGoal } from "@/types/finance";

export function GoalStoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = React.useState(() => new GoalStore({ goals: [] }));
  const hydrated = store.useState("hydrated");

  React.useEffect(() => {
    const controller = new AbortController();

    async function load(signal: AbortSignal) {
      const stored = await getGoals();
      if (signal.aborted) return;

      store.setGoals(stored);
      store.setHydrated(true);
    }

    load(controller.signal);

    return () => {
      controller.abort();
    };
  }, [store]);

  useDebouncedPersistence<InvestmentGoal[]>(store, "goals", saveGoals, hydrated);

  return <GoalStoreContext.Provider value={store}>{children}</GoalStoreContext.Provider>;
}
