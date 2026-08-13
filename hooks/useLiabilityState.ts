import type { LiabilityType, LoanLiability } from "@/types/finance";
import { useLiabilityStore } from "./useLiabilityStore";

interface LiabilityStateMap {
  liabilities: LoanLiability[];
  hydrated: boolean;
  totalOutstandingDebt: number;
  totalMonthlyEmi: number;
  totalByType: Partial<Record<LiabilityType, number>>;
}

export function useLiabilityState<K extends keyof LiabilityStateMap>(key: K): LiabilityStateMap[K] {
  const store = useLiabilityStore();
  return (store.useState as (key: K) => LiabilityStateMap[K])(key);
}
