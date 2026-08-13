"use client";

import * as React from "react";
import { SimulationStoreContext } from "@/contexts/SimulationStoreContext";
import { useDebouncedPersistence } from "@/hooks/useDebouncedPersistence";
import { saveSettings } from "@/lib/db/settings.actions";
import { SimulationStore } from "@/stores/simulation/SimulationStore";
import type { SimulationSettings } from "@/types/finance";

export interface SimulationStoreProviderProps {
  children: React.ReactNode;
  initialSettings: SimulationSettings | null;
}

export function SimulationStoreProvider({ children, initialSettings }: SimulationStoreProviderProps) {
  const [store] = React.useState(
    () => new SimulationStore(initialSettings ? { ...initialSettings, hydrated: true } : { hydrated: true }),
  );
  const hydrated = store.useState("hydrated");

  useDebouncedPersistence<SimulationSettings>(store, "settings", saveSettings, hydrated);

  return <SimulationStoreContext.Provider value={store}>{children}</SimulationStoreContext.Provider>;
}
