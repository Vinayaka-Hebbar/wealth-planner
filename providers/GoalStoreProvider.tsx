"use client";

import * as React from "react";
import { GoalStoreContext } from "@/contexts/GoalStoreContext";
import { useDebouncedPersistence } from "@/hooks/useDebouncedPersistence";
import { loadGoals, saveGoals } from "@/lib/indexeddb/persistence";
import { demoGoal } from "@/lib/seed/demoData";
import { GoalStore } from "@/stores/goal/GoalStore";
import type { InvestmentGoal } from "@/types/finance";

export function GoalStoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = React.useState(
    () => new GoalStore({ goals: [demoGoal], activeGoalId: demoGoal.id }),
  );
  const hydrated = store.useState("hydrated");

  React.useEffect(() => {
    const controller = new AbortController();

    async function load(signal: AbortSignal) {
      const stored = await loadGoals();
      if (signal.aborted) return;

      if (stored.length > 0) {
        store.setGoals(stored);
      } else {
        await saveGoals(store.select("goals"));
      }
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
