"use client";

import * as React from "react";
import { LiabilityStoreContext } from "@/contexts/LiabilityStoreContext";
import { useDebouncedPersistence } from "@/hooks/useDebouncedPersistence";
import { getLiabilities, saveLiabilities } from "@/lib/db/liabilities.actions";
import { LiabilityStore } from "@/stores/liability/LiabilityStore";
import type { LoanLiability } from "@/types/finance";

export function LiabilityStoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = React.useState(() => new LiabilityStore({ liabilities: [] }));
  const hydrated = store.useState("hydrated");

  React.useEffect(() => {
    const controller = new AbortController();

    async function load(signal: AbortSignal) {
      const stored = await getLiabilities();
      if (signal.aborted) return;

      store.setLiabilities(stored);
      store.setHydrated(true);
    }

    load(controller.signal);

    return () => {
      controller.abort();
    };
  }, [store]);

  useDebouncedPersistence<LoanLiability[]>(store, "liabilities", saveLiabilities, hydrated);

  return <LiabilityStoreContext.Provider value={store}>{children}</LiabilityStoreContext.Provider>;
}
