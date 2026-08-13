import { ReactStore } from "@base-ui/utils/store";
import { clampAllocationTo100 } from "@/lib/calculations/allocation";
import { ALLOCATION_PRESETS } from "@/lib/constants";
import type { AllocationTarget } from "@/types/finance";
import { memoizeSelector } from "../memoizeSelector";

export interface AllocationState extends AllocationTarget {
  hydrated: boolean;
}

const selectors = {
  allocation: memoizeSelector(
    (state: AllocationState): AllocationTarget => ({
      equity: state.equity,
      debt: state.debt,
      gold: state.gold,
      preset: state.preset,
    }),
  ),
  equity: (state: AllocationState) => state.equity,
  debt: (state: AllocationState) => state.debt,
  gold: (state: AllocationState) => state.gold,
  preset: (state: AllocationState) => state.preset,
  hydrated: (state: AllocationState) => state.hydrated,
};

/** Owns the target equity/debt/gold allocation, always kept summed to 100%. */
export class AllocationStore extends ReactStore<
  Readonly<AllocationState>,
  Record<string, never>,
  typeof selectors
> {
  constructor(initialState?: Partial<AllocationState>) {
    super(createInitialState(initialState), {}, selectors);
  }

  setPreset(preset: keyof typeof ALLOCATION_PRESETS) {
    this.update({ ...ALLOCATION_PRESETS[preset], preset });
  }

  setSlider(key: "equity" | "debt" | "gold", value: number) {
    const next = clampAllocationTo100(key, value, {
      equity: this.state.equity,
      debt: this.state.debt,
      gold: this.state.gold,
      preset: this.state.preset,
    });
    this.update(next);
  }

  setCustom(allocation: AllocationTarget) {
    this.update(allocation);
  }

  setHydrated(hydrated: boolean) {
    this.set("hydrated", hydrated);
  }
}

function createInitialState(initialState?: Partial<AllocationState>): AllocationState {
  return {
    equity: 60,
    debt: 30,
    gold: 10,
    preset: "balanced",
    hydrated: false,
    ...initialState,
  };
}
