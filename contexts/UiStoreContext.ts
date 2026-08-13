import * as React from "react";
import type { UiStore } from "@/stores/ui/UiStore";

export const UiStoreContext = React.createContext<UiStore | null>(null);
