import * as React from "react";
import type { IncomeStore } from "@/stores/income/IncomeStore";

export const IncomeStoreContext = React.createContext<IncomeStore | null>(null);
