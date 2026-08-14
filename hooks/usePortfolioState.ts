import type { AccountType, FinancialAccount } from "@/types/finance";
import { usePortfolioStore } from "./usePortfolioStore";

interface PortfolioStateMap {
  accounts: FinancialAccount[];
  hydrated: boolean;
  netWorth: number;
  liquidNetWorth: number;
  goalProjectionAssets: number;
  investedGoalAssets: number;
  bankGoalAssets: number;
  epfAccount: FinancialAccount | undefined;
  totalByType: Partial<Record<AccountType, number>>;
}

export function usePortfolioState<K extends keyof PortfolioStateMap>(key: K): PortfolioStateMap[K] {
  const store = usePortfolioStore();
  return (store.useState as (key: K) => PortfolioStateMap[K])(key);
}
