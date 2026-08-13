import type { CareerEntry } from "@/types/finance";
import { useCareerStore } from "./useCareerStore";

interface CareerStateMap {
  careerEntries: CareerEntry[];
  hydrated: boolean;
}

export function useCareerState<K extends keyof CareerStateMap>(key: K): CareerStateMap[K] {
  const store = useCareerStore();
  return (store.useState as (key: K) => CareerStateMap[K])(key);
}
