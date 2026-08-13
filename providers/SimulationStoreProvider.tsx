"use client";

import * as React from "react";
import { SimulationStoreContext } from "@/contexts/SimulationStoreContext";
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

  return <SimulationStoreContext.Provider value={store}>{children}</SimulationStoreContext.Provider>;
}
