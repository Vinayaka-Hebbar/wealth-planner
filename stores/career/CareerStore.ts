import { ReactStore } from "@base-ui/utils/store";
import type { CareerEntry } from "@/types/finance";

export interface CareerState {
  careerEntries: CareerEntry[];
  hydrated: boolean;
}

const selectors = {
  careerEntries: (state: CareerState) => state.careerEntries,
  hydrated: (state: CareerState) => state.hydrated,
};

export class CareerStore extends ReactStore<
  Readonly<CareerState>,
  Record<string, never>,
  typeof selectors
> {
  constructor(initialState?: Partial<CareerState>) {
    super(createInitialState(initialState), {}, selectors);
  }

  addCareerEntry(item: CareerEntry) {
    this.set("careerEntries", [...this.state.careerEntries, item]);
  }

  updateCareerEntry(id: string, patch: Partial<CareerEntry>) {
    this.set(
      "careerEntries",
      this.state.careerEntries.map((item) =>
        item.id === id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item,
      ),
    );
  }

  removeCareerEntry(id: string) {
    this.set(
      "careerEntries",
      this.state.careerEntries.filter((item) => item.id !== id),
    );
  }

  setCareerEntries(items: CareerEntry[]) {
    this.set("careerEntries", items);
  }

  setHydrated(hydrated: boolean) {
    this.set("hydrated", hydrated);
  }
}

function createInitialState(initialState?: Partial<CareerState>): CareerState {
  return {
    careerEntries: [],
    hydrated: Boolean(initialState?.hydrated ?? (initialState?.careerEntries && initialState.careerEntries.length > 0)),
    ...initialState,
  };
}
