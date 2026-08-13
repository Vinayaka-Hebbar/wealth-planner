import { ReactStore } from "@base-ui/utils/store";

export interface UiState {
  whatIfPanelOpen: boolean;
  mobileNavOpen: boolean;
}

const selectors = {
  whatIfPanelOpen: (state: UiState) => state.whatIfPanelOpen,
  mobileNavOpen: (state: UiState) => state.mobileNavOpen,
};

/** Shell-scoped UI state (What-If panel, mobile nav) — not persisted, not app-wide. */
export class UiStore extends ReactStore<Readonly<UiState>, Record<string, never>, typeof selectors> {
  constructor(initialState?: Partial<UiState>) {
    super({ whatIfPanelOpen: false, mobileNavOpen: false, ...initialState }, {}, selectors);
  }

  openWhatIfPanel() {
    this.set("whatIfPanelOpen", true);
  }

  closeWhatIfPanel() {
    this.set("whatIfPanelOpen", false);
  }

  setWhatIfPanelOpen(open: boolean) {
    this.set("whatIfPanelOpen", open);
  }

  setMobileNavOpen(open: boolean) {
    this.set("mobileNavOpen", open);
  }
}
