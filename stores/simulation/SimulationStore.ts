import { ReactStore } from "@base-ui/utils/store";
import { demoSettings } from "@/lib/seed/demo-data";
import type { SimulationSettings } from "@/types/finance";
import { memoizeSelector } from "../memoizeSelector";

export interface SimulationState extends SimulationSettings {
  hydrated: boolean;
}

const selectors = {
  settings: memoizeSelector((state: SimulationState): SimulationSettings => {
    const { hydrated, ...settings } = state;
    void hydrated;
    return settings;
  }),
  hydrated: (state: SimulationState) => state.hydrated,
  monthlyIncome: (state: SimulationState) => state.monthlyIncome,
  monthlyExpenses: (state: SimulationState) => state.monthlyExpenses,
  monthlySip: (state: SimulationState) => state.monthlySip,
  investmentReturn: (state: SimulationState) => state.investmentReturn,
  pfMonthlyContribution: (state: SimulationState) => state.pfMonthlyContribution,
  pfAnnualRate: (state: SimulationState) => state.pfAnnualRate,
  targetAmount: (state: SimulationState) => state.targetAmount,
  targetDurationMonths: (state: SimulationState) => state.targetDurationMonths,
  emergencyFundMonths: (state: SimulationState) => state.emergencyFundMonths,
  emergencyFundExcluded: (state: SimulationState) => state.emergencyFundExcluded,
  savingsRate: (state: SimulationState) =>
    state.monthlyIncome > 0 ? (state.monthlySip / state.monthlyIncome) * 100 : 0,
};

/** Owns the What-If assumptions (income, SIP, returns, PF, target) that drive every projection. */
export class SimulationStore extends ReactStore<
  Readonly<SimulationState>,
  Record<string, never>,
  typeof selectors
> {
  constructor(initialState?: Partial<SimulationState>) {
    super(createInitialState(initialState), {}, selectors);
  }

  updateAssumption<K extends keyof SimulationSettings>(key: K, value: SimulationSettings[K]) {
    this.set(key, value);
  }

  setSettings(settings: SimulationSettings) {
    this.update(settings);
  }

  resetToDefaults() {
    this.update(demoSettings);
  }

  setHydrated(hydrated: boolean) {
    this.set("hydrated", hydrated);
  }
}

function createInitialState(initialState?: Partial<SimulationState>): SimulationState {
  return {
    ...demoSettings,
    hydrated: false,
    ...initialState,
  };
}
