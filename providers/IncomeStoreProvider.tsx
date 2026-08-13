"use client";

import * as React from "react";
import { IncomeStoreContext } from "@/contexts/IncomeStoreContext";
import { useDebouncedPersistence } from "@/hooks/useDebouncedPersistence";
import { saveIncomeSources } from "@/lib/db/income-sources.actions";
import { IncomeStore } from "@/stores/income/IncomeStore";
import type { IncomeSource } from "@/types/finance";

export interface IncomeStoreProviderProps {
  children: React.ReactNode;
  initialIncomeSources: IncomeSource[];
}

export function IncomeStoreProvider({ children, initialIncomeSources }: IncomeStoreProviderProps) {
  const [store] = React.useState(
    () => new IncomeStore({ incomeSources: initialIncomeSources, hydrated: true }),
  );
  const hydrated = store.useState("hydrated");

  useDebouncedPersistence<IncomeSource[]>(store, "incomeSources", saveIncomeSources, hydrated);

  return <IncomeStoreContext.Provider value={store}>{children}</IncomeStoreContext.Provider>;
}
