import { ReactStore } from "@base-ui/utils/store";
import type { ProjectionMonthRow } from "@/lib/calculations/types";

export interface VisibleLines {
  contributions: boolean;
  growth: boolean;
  pf: boolean;
  total: boolean;
  goalLine: boolean;
}

export type ProjectionViewMode = "chart" | "table";

export interface ProjectionState {
  months: number;
  series: ProjectionMonthRow[];
  visibleLines: VisibleLines;
  viewMode: ProjectionViewMode;
}

const selectors = {
  series: (state: ProjectionState) => state.series,
  visibleLines: (state: ProjectionState) => state.visibleLines,
  viewMode: (state: ProjectionState) => state.viewMode,
  months: (state: ProjectionState) => state.months,
  finalRow: (state: ProjectionState) => state.series[state.series.length - 1],
};

/**
 * Owns the derived monthly projection series plus chart/table display state.
 * The series itself is recomputed in ProjectionStoreProvider and pushed in via setSeries.
 */
export class ProjectionStore extends ReactStore<
  Readonly<ProjectionState>,
  Record<string, never>,
  typeof selectors
> {
  constructor(initialState?: Partial<ProjectionState>) {
    super(createInitialState(initialState), {}, selectors);
  }

  setSeries(series: ProjectionMonthRow[]) {
    this.set("series", series);
  }

  toggleLine(key: keyof VisibleLines) {
    this.set("visibleLines", { ...this.state.visibleLines, [key]: !this.state.visibleLines[key] });
  }

  setViewMode(viewMode: ProjectionViewMode) {
    this.set("viewMode", viewMode);
  }

  setMonths(months: number) {
    this.set("months", months);
  }
}

function createInitialState(initialState?: Partial<ProjectionState>): ProjectionState {
  return {
    months: 36,
    series: [],
    visibleLines: { contributions: true, growth: true, pf: true, total: true, goalLine: true },
    viewMode: "chart",
    ...initialState,
  };
}
