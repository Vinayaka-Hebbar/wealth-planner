import * as React from "react";
import { IncomeStoreContext } from "@/contexts/IncomeStoreContext";

export function useIncomeStore() {
  const store = React.useContext(IncomeStoreContext);
  if (store === null) {
    throw new Error("useIncomeStore must be used within IncomeStoreProvider.");
  }
  return store;
}
