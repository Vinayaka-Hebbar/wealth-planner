"use client";

import * as React from "react";
import { AllocationStoreContext } from "@/contexts/AllocationStoreContext";
import { useDebouncedPersistence } from "@/hooks/useDebouncedPersistence";
import { getAllocation, saveAllocation } from "@/lib/db/allocation.actions";
import { AllocationStore } from "@/stores/allocation/AllocationStore";
import type { AllocationTarget } from "@/types/finance";

export function AllocationStoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = React.useState(() => new AllocationStore());
  const hydrated = store.useState("hydrated");

  React.useEffect(() => {
    const controller = new AbortController();

    async function load(signal: AbortSignal) {
      const stored = await getAllocation();
      if (signal.aborted) return;

      if (stored) {
        store.setCustom(stored);
      }
      store.setHydrated(true);
    }

    load(controller.signal);

    return () => {
      controller.abort();
    };
  }, [store]);

  useDebouncedPersistence<AllocationTarget>(store, "allocation", saveAllocation, hydrated);

  return <AllocationStoreContext.Provider value={store}>{children}</AllocationStoreContext.Provider>;
}
