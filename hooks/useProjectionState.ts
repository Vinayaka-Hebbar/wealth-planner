import type { ProjectionMonthRow } from "@/lib/calculations/types";
import type { ProjectionViewMode, VisibleLines } from "@/stores/projection/ProjectionStore";
import { useProjectionStore } from "./useProjectionStore";

interface ProjectionStateMap {
  series: ProjectionMonthRow[];
  visibleLines: VisibleLines;
  viewMode: ProjectionViewMode;
  months: number;
  finalRow: ProjectionMonthRow | undefined;
}

export function useProjectionState<K extends keyof ProjectionStateMap>(key: K): ProjectionStateMap[K] {
  const store = useProjectionStore();
  return (store.useState as (key: K) => ProjectionStateMap[K])(key);
}
