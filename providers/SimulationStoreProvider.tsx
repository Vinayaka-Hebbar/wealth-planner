"use client";

import * as React from "react";
import { SimulationStoreContext } from "@/contexts/SimulationStoreContext";
import { useDebouncedPersistence } from "@/hooks/useDebouncedPersistence";
import { getSettings, saveSettings } from "@/lib/db/settings.actions";
import { SimulationStore } from "@/stores/simulation/SimulationStore";
import type { SimulationSettings } from "@/types/finance";

export function SimulationStoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = React.useState(() => new SimulationStore());
  const hydrated = store.useState("hydrated");

  React.useEffect(() => {
    const controller = new AbortController();

    async function load(signal: AbortSignal) {
      const stored = await getSettings();
      if (signal.aborted) return;

      if (stored) {
        store.setSettings(stored);
      }
      store.setHydrated(true);
    }

    load(controller.signal);

    return () => {
      controller.abort();
    };
  }, [store]);

  useDebouncedPersistence<SimulationSettings>(store, "settings", saveSettings, hydrated);

  return <SimulationStoreContext.Provider value={store}>{children}</SimulationStoreContext.Provider>;
}
