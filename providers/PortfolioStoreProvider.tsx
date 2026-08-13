"use client";

import * as React from "react";
import { PortfolioStoreContext } from "@/contexts/PortfolioStoreContext";
import { useDebouncedPersistence } from "@/hooks/useDebouncedPersistence";
import { loadAccounts, saveAccounts } from "@/lib/indexeddb/persistence";
import { demoAccounts } from "@/lib/seed/demoData";
import { PortfolioStore } from "@/stores/portfolio/PortfolioStore";
import type { FinancialAccount } from "@/types/finance";

export function PortfolioStoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = React.useState(() => new PortfolioStore({ accounts: demoAccounts }));
  const hydrated = store.useState("hydrated");

  React.useEffect(() => {
    const controller = new AbortController();

    async function load(signal: AbortSignal) {
      const stored = await loadAccounts();
      if (signal.aborted) return;

      if (stored.length > 0) {
        store.setAccounts(stored);
      } else {
        await saveAccounts(store.select("accounts"));
      }
      store.setHydrated(true);
    }

    load(controller.signal);

    return () => {
      controller.abort();
    };
  }, [store]);

  useDebouncedPersistence<FinancialAccount[]>(store, "accounts", saveAccounts, hydrated);

  return <PortfolioStoreContext.Provider value={store}>{children}</PortfolioStoreContext.Provider>;
}
