"use client";

import * as React from "react";
import { CareerStoreContext } from "@/contexts/CareerStoreContext";
import { useDebouncedPersistence } from "@/hooks/useDebouncedPersistence";
import { saveCareerEntries } from "@/lib/db/career.actions";
import { CareerStore } from "@/stores/career/CareerStore";
import type { CareerEntry } from "@/types/finance";

export interface CareerStoreProviderProps {
  children: React.ReactNode;
  initialCareerEntries: CareerEntry[];
}

export function CareerStoreProvider({ children, initialCareerEntries }: CareerStoreProviderProps) {
  const [store] = React.useState(
    () => new CareerStore({ careerEntries: initialCareerEntries, hydrated: true }),
  );
  const hydrated = store.useState("hydrated");

  useDebouncedPersistence<CareerEntry[]>(store, "careerEntries", saveCareerEntries, hydrated);

  return <CareerStoreContext.Provider value={store}>{children}</CareerStoreContext.Provider>;
}
