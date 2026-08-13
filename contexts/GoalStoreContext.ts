import * as React from "react";
import type { GoalStore } from "@/stores/goal/GoalStore";

export const GoalStoreContext = React.createContext<GoalStore | null>(null);
