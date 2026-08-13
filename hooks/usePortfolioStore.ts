import * as React from "react";
import { PortfolioStoreContext } from "@/contexts/PortfolioStoreContext";

export function usePortfolioStore() {
  const store = React.useContext(PortfolioStoreContext);
  if (store === null) {
    throw new Error("usePortfolioStore must be used within PortfolioStoreProvider.");
  }
  return store;
}
