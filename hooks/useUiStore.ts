import * as React from "react";
import { UiStoreContext } from "@/contexts/UiStoreContext";

export function useUiStore() {
  const store = React.useContext(UiStoreContext);
  if (store === null) {
    throw new Error("useUiStore must be used within UiStoreProvider.");
  }
  return store;
}
