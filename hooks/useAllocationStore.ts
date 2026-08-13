import * as React from "react";
import { AllocationStoreContext } from "@/contexts/AllocationStoreContext";

export function useAllocationStore() {
  const store = React.useContext(AllocationStoreContext);
  if (store === null) {
    throw new Error("useAllocationStore must be used within AllocationStoreProvider.");
  }
  return store;
}
