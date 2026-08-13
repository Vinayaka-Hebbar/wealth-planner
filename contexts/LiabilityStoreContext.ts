import * as React from "react";
import type { LiabilityStore } from "@/stores/liability/LiabilityStore";

export const LiabilityStoreContext = React.createContext<LiabilityStore | null>(null);
