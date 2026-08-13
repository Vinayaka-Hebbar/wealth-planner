import * as React from "react";
import type { CareerStore } from "@/stores/career/CareerStore";

export const CareerStoreContext = React.createContext<CareerStore | null>(null);
