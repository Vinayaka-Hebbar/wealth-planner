import * as React from "react";
import { LiabilityStoreContext } from "@/contexts/LiabilityStoreContext";

export function useLiabilityStore() {
  const store = React.useContext(LiabilityStoreContext);
  if (store === null) {
    throw new Error("useLiabilityStore must be used within LiabilityStoreProvider.");
  }
  return store;
}
