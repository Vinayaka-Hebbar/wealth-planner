import { ReactStore } from "@base-ui/utils/store";
import type { LiabilityType, LoanLiability } from "@/types/finance";
import { memoizeSelector } from "../memoizeSelector";

export interface LiabilityState {
  liabilities: LoanLiability[];
  hydrated: boolean;
}

const selectors = {
  liabilities: (state: LiabilityState) => state.liabilities,
  hydrated: (state: LiabilityState) => state.hydrated,
  totalOutstandingDebt: (state: LiabilityState) =>
    state.liabilities.reduce((sum, item) => sum + item.outstandingPrincipal, 0),
  totalMonthlyEmi: (state: LiabilityState) =>
    state.liabilities.reduce((sum, item) => sum + item.monthlyEmi, 0),
  totalByType: memoizeSelector((state: LiabilityState) => {
    const totals: Partial<Record<LiabilityType, number>> = {};
    for (const item of state.liabilities) {
      totals[item.type] = (totals[item.type] ?? 0) + item.outstandingPrincipal;
    }
    return totals;
  }),
  liabilityById: (state: LiabilityState, id: string) =>
    state.liabilities.find((item) => item.id === id),
};

export class LiabilityStore extends ReactStore<
  Readonly<LiabilityState>,
  Record<string, never>,
  typeof selectors
> {
  constructor(initialState?: Partial<LiabilityState>) {
    super(createInitialState(initialState), {}, selectors);
  }

  addLiability(item: LoanLiability) {
    this.set("liabilities", [...this.state.liabilities, item]);
  }

  updateLiability(id: string, patch: Partial<LoanLiability>) {
    this.set(
      "liabilities",
      this.state.liabilities.map((a) =>
        a.id === id ? { ...a, ...patch, updatedAt: new Date().toISOString() } : a,
      ),
    );
  }

  removeLiability(id: string) {
    this.set(
      "liabilities",
      this.state.liabilities.filter((a) => a.id !== id),
    );
  }

  setLiabilities(items: LoanLiability[]) {
    this.set("liabilities", items);
  }

  setHydrated(hydrated: boolean) {
    this.set("hydrated", hydrated);
  }
}

function createInitialState(initialState?: Partial<LiabilityState>): LiabilityState {
  return {
    liabilities: [],
    hydrated: Boolean(initialState?.hydrated ?? (initialState?.liabilities && initialState.liabilities.length > 0)),
    ...initialState,
  };
}
