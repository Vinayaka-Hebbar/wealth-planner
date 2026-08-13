import * as React from "react";
import { SimulationStoreContext } from "@/contexts/SimulationStoreContext";

export function useSimulationStore() {
  const store = React.useContext(SimulationStoreContext);
  if (store === null) {
    throw new Error("useSimulationStore must be used within SimulationStoreProvider.");
  }
  return store;
}
