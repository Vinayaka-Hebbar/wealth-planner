import * as React from "react";
import { GoalStoreContext } from "@/contexts/GoalStoreContext";

export function useGoalStore() {
  const store = React.useContext(GoalStoreContext);
  if (store === null) {
    throw new Error("useGoalStore must be used within GoalStoreProvider.");
  }
  return store;
}
