import type { AllocationPreset, AllocationTarget } from "@/types/finance";
import { useAllocationStore } from "./useAllocationStore";

interface AllocationStateMap {
  allocation: AllocationTarget;
  equity: number;
  debt: number;
  gold: number;
  preset: AllocationPreset;
  hydrated: boolean;
}

export function useAllocationState<K extends keyof AllocationStateMap>(key: K): AllocationStateMap[K] {
  const store = useAllocationStore();
  return (store.useState as (key: K) => AllocationStateMap[K])(key);
}
