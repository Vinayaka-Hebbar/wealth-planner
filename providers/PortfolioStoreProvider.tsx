"use client";

import * as React from "react";
import { PortfolioStoreContext } from "@/contexts/PortfolioStoreContext";
import { useDebouncedPersistence } from "@/hooks/useDebouncedPersistence";
import { getAccounts, saveAccounts } from "@/lib/db/accounts.actions";
import { PortfolioStore } from "@/stores/portfolio/PortfolioStore";
import type { FinancialAccount } from "@/types/finance";

export function PortfolioStoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = React.useState(() => new PortfolioStore({ accounts: [] }));
  const hydrated = store.useState("hydrated");

  React.useEffect(() => {
    const controller = new AbortController();

    async function load(signal: AbortSignal) {
      const stored = await getAccounts();
      if (signal.aborted) return;

      store.setAccounts(stored);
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
