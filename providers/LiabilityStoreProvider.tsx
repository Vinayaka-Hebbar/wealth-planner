"use client";

import * as React from "react";
import { LiabilityStoreContext } from "@/contexts/LiabilityStoreContext";
import { useDebouncedPersistence } from "@/hooks/useDebouncedPersistence";
import { saveLiabilities } from "@/lib/db/liabilities.actions";
import { LiabilityStore } from "@/stores/liability/LiabilityStore";
import type { LoanLiability } from "@/types/finance";

export interface LiabilityStoreProviderProps {
  children: React.ReactNode;
  initialLiabilities: LoanLiability[];
}

export function LiabilityStoreProvider({ children, initialLiabilities }: LiabilityStoreProviderProps) {
  const [store] = React.useState(
    () => new LiabilityStore({ liabilities: initialLiabilities, hydrated: true }),
  );
  const hydrated = store.useState("hydrated");

  useDebouncedPersistence<LoanLiability[]>(store, "liabilities", saveLiabilities, hydrated);

  return <LiabilityStoreContext.Provider value={store}>{children}</LiabilityStoreContext.Provider>;
}
