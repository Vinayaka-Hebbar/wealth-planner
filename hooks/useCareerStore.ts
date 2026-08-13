import * as React from "react";
import { CareerStoreContext } from "@/contexts/CareerStoreContext";

export function useCareerStore() {
  const store = React.useContext(CareerStoreContext);
  if (store === null) {
    throw new Error("useCareerStore must be used within CareerStoreProvider.");
  }
  return store;
}
