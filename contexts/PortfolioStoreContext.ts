import * as React from "react";
import type { PortfolioStore } from "@/stores/portfolio/PortfolioStore";

export const PortfolioStoreContext = React.createContext<PortfolioStore | null>(null);
