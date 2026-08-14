import { ReactStore } from "@base-ui/utils/store";
import type { AccountType, FinancialAccount } from "@/types/finance";
import { memoizeSelector } from "../memoizeSelector";

export interface PortfolioState {
  accounts: FinancialAccount[];
  hydrated: boolean;
}

const selectors = {
  accounts: (state: PortfolioState) => state.accounts,
  hydrated: (state: PortfolioState) => state.hydrated,
  netWorth: (state: PortfolioState) =>
    state.accounts
      .filter((a) => a.includeInNetWorth)
      .reduce((sum, a) => sum + a.balance, 0),
  liquidNetWorth: (state: PortfolioState) =>
    state.accounts
      .filter((a) => a.includeInNetWorth && a.liquid)
      .reduce((sum, a) => sum + a.balance, 0),
  goalProjectionAssets: (state: PortfolioState) =>
    state.accounts
      .filter((a) => a.includeInGoalProjection)
      .reduce((sum, a) => sum + a.balance, 0),
  investedGoalAssets: (state: PortfolioState) =>
    state.accounts
      .filter(
        (a) =>
          a.includeInGoalProjection &&
          a.type !== "epf" &&
          a.type !== "bank" &&
          a.type !== "cash",
      )
      .reduce((sum, a) => sum + a.balance, 0),
  bankGoalAssets: (state: PortfolioState) =>
    state.accounts
      .filter(
        (a) =>
          a.includeInGoalProjection &&
          (a.type === "bank" || a.type === "cash"),
      )
      .reduce((sum, a) => sum + a.balance, 0),
  epfAccount: (state: PortfolioState) => state.accounts.find((a) => a.type === "epf"),
  totalByType: memoizeSelector((state: PortfolioState) => {
    const totals: Partial<Record<AccountType, number>> = {};
    for (const account of state.accounts) {
      totals[account.type] = (totals[account.type] ?? 0) + account.balance;
    }
    return totals;
  }),
  accountById: (state: PortfolioState, id: string) => state.accounts.find((a) => a.id === id),
};

/** Owns the list of financial accounts and derived net-worth aggregates. */
export class PortfolioStore extends ReactStore<
  Readonly<PortfolioState>,
  Record<string, never>,
  typeof selectors
> {
  constructor(initialState?: Partial<PortfolioState>) {
    super(createInitialState(initialState), {}, selectors);
  }

  addAccount(account: FinancialAccount) {
    this.set("accounts", [...this.state.accounts, account]);
  }

  updateAccount(id: string, patch: Partial<FinancialAccount>) {
    this.set(
      "accounts",
      this.state.accounts.map((a) =>
        a.id === id ? { ...a, ...patch, updatedAt: new Date().toISOString() } : a,
      ),
    );
  }

  removeAccount(id: string) {
    this.set(
      "accounts",
      this.state.accounts.filter((a) => a.id !== id),
    );
  }

  setAccounts(accounts: FinancialAccount[]) {
    this.set("accounts", accounts);
  }

  setHydrated(hydrated: boolean) {
    this.set("hydrated", hydrated);
  }
}

function createInitialState(initialState?: Partial<PortfolioState>): PortfolioState {
  return {
    accounts: [],
    hydrated: Boolean(initialState?.hydrated ?? (initialState?.accounts && initialState.accounts.length > 0)),
    ...initialState,
  };
}
