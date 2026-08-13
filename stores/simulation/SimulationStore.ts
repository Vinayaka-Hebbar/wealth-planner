import { ReactStore } from "@base-ui/utils/store";
import { DEFAULT_PF_ANNUAL_RATE } from "@/lib/constants";
import type { SimulationSettings } from "@/types/finance";
import { memoizeSelector } from "../memoizeSelector";

export interface SimulationState extends SimulationSettings {
  hydrated: boolean;
}

const emptySettings: SimulationSettings = {
  monthlyIncome: 0,
  monthlyExpenses: 0,
  monthlySip: 0,
  annualSalaryGrowth: 0,
  annualSipGrowth: 0,
  investmentReturn: 10,
  pfMonthlyContribution: 0,
  pfAnnualRate: DEFAULT_PF_ANNUAL_RATE,
  inflation: 6,
  taxRate: 0,
  targetAmount: 0,
  targetDurationMonths: 36,
  emergencyFundMonths: 6,
  emergencyFundExcluded: false,
};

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
  private onboardedSettings: SimulationSettings;

  constructor(initialState?: Partial<SimulationState>) {
    const state = createInitialState(initialState);
    super(state, {}, selectors);
    const { hydrated, ...settings } = state;
    void hydrated;
    this.onboardedSettings = { ...settings };
  }

  setOnboardedSettings(settings: SimulationSettings) {
    this.onboardedSettings = { ...settings };
    this.update(settings);
  }

  getOnboardedSettings(): SimulationSettings {
    return { ...this.onboardedSettings };
  }

  resetToOnboarded() {
    this.update(this.onboardedSettings);
  }

  updateAssumption<K extends keyof SimulationSettings>(key: K, value: SimulationSettings[K]) {
    this.set(key, value);
  }

  setSettings(settings: SimulationSettings) {
    this.update(settings);
  }

  resetToDefaults() {
    this.update(emptySettings);
  }

  setHydrated(hydrated: boolean) {
    this.set("hydrated", hydrated);
  }
}

function createInitialState(initialState?: Partial<SimulationState>): SimulationState {
  return {
    ...emptySettings,
    ...initialState,
    hydrated: Boolean(initialState?.hydrated ?? (initialState && Object.keys(initialState).length > 0)),
  };
}
