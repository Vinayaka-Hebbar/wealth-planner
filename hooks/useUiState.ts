import { useUiStore } from "./useUiStore";

interface UiStateMap {
  whatIfPanelOpen: boolean;
  mobileNavOpen: boolean;
}

export function useUiState<K extends keyof UiStateMap>(key: K): UiStateMap[K] {
  const store = useUiStore();
  return (store.useState as (key: K) => UiStateMap[K])(key);
}
