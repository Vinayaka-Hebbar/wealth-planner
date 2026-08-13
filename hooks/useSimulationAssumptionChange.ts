import * as React from "react";
import type { SimulationSettings } from "@/types/finance";
import { useSimulationStore } from "./useSimulationStore";

/** Stable onChange handler bound to a single SimulationSettings key. */
export function useSimulationAssumptionChange<K extends keyof SimulationSettings>(key: K) {
  const store = useSimulationStore();
  return React.useCallback((value: SimulationSettings[K]) => store.updateAssumption(key, value), [store, key]);
}
