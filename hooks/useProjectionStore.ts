import * as React from "react";
import { ProjectionStoreContext } from "@/contexts/ProjectionStoreContext";

export function useProjectionStore() {
  const store = React.useContext(ProjectionStoreContext);
  if (store === null) {
    throw new Error("useProjectionStore must be used within ProjectionStoreProvider.");
  }
  return store;
}
