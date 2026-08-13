import * as React from "react";
import type { AllocationStore } from "@/stores/allocation/AllocationStore";

export const AllocationStoreContext = React.createContext<AllocationStore | null>(null);
