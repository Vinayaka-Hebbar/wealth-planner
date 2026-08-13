import * as React from "react";
import type { SimulationStore } from "@/stores/simulation/SimulationStore";

export const SimulationStoreContext = React.createContext<SimulationStore | null>(null);
