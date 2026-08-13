"use client";

import * as React from "react";
import { PortfolioStoreContext } from "@/contexts/PortfolioStoreContext";
import { useDebouncedPersistence } from "@/hooks/useDebouncedPersistence";
import { saveAccounts } from "@/lib/db/accounts.actions";
import { PortfolioStore } from "@/stores/portfolio/PortfolioStore";
import type { FinancialAccount } from "@/types/finance";

export interface PortfolioStoreProviderProps {
  children: React.ReactNode;
  initialAccounts: FinancialAccount[];
}

export function PortfolioStoreProvider({ children, initialAccounts }: PortfolioStoreProviderProps) {
  const [store] = React.useState(
    () => new PortfolioStore({ accounts: initialAccounts, hydrated: true }),
  );
  const hydrated = store.useState("hydrated");

  useDebouncedPersistence<FinancialAccount[]>(store, "accounts", saveAccounts, hydrated);

  return <PortfolioStoreContext.Provider value={store}>{children}</PortfolioStoreContext.Provider>;
}
