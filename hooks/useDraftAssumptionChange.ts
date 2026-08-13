import * as React from "react";
import type { SimulationSettings } from "@/types/finance";

/** Stable onChange handler that updates local draft state instead of the store directly. */
export function useDraftAssumptionChange<K extends keyof SimulationSettings>(
  key: K,
  setDraft: React.Dispatch<React.SetStateAction<SimulationSettings>>,
) {
  return React.useCallback(
    (value: SimulationSettings[K]) => setDraft((prev) => ({ ...prev, [key]: value })),
    [key, setDraft],
  );
}
