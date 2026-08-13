import { ReactStore } from "@base-ui/utils/store";
import type { IncomeSource } from "@/types/finance";

export interface IncomeState {
  incomeSources: IncomeSource[];
  hydrated: boolean;
}

const selectors = {
  incomeSources: (state: IncomeState) => state.incomeSources,
  hydrated: (state: IncomeState) => state.hydrated,
};

export class IncomeStore extends ReactStore<
  Readonly<IncomeState>,
  Record<string, never>,
  typeof selectors
> {
  constructor(initialState?: Partial<IncomeState>) {
    super(createInitialState(initialState), {}, selectors);
  }

  addIncomeSource(item: IncomeSource) {
    this.set("incomeSources", [...this.state.incomeSources, item]);
  }

  updateIncomeSource(id: string, patch: Partial<IncomeSource>) {
    this.set(
      "incomeSources",
      this.state.incomeSources.map((item) =>
        item.id === id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item,
      ),
    );
  }

  removeIncomeSource(id: string) {
    this.set(
      "incomeSources",
      this.state.incomeSources.filter((item) => item.id !== id),
    );
  }

  setIncomeSources(items: IncomeSource[]) {
    this.set("incomeSources", items);
  }

  setHydrated(hydrated: boolean) {
    this.set("hydrated", hydrated);
  }
}

function createInitialState(initialState?: Partial<IncomeState>): IncomeState {
  return {
    incomeSources: [],
    hydrated: Boolean(initialState?.hydrated ?? (initialState?.incomeSources && initialState.incomeSources.length > 0)),
    ...initialState,
  };
}
