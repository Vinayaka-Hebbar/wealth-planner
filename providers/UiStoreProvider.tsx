"use client";

import * as React from "react";
import { UiStoreContext } from "@/contexts/UiStoreContext";
import { UiStore } from "@/stores/ui/UiStore";

export function UiStoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = React.useState(() => new UiStore());

  return <UiStoreContext.Provider value={store}>{children}</UiStoreContext.Provider>;
}
