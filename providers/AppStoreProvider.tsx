"use client";

import * as React from "react";
import { AllocationStoreProvider } from "./AllocationStoreProvider";
import { GoalStoreProvider } from "./GoalStoreProvider";
import { PortfolioStoreProvider } from "./PortfolioStoreProvider";
import { ProjectionStoreProvider } from "./ProjectionStoreProvider";
import { SimulationStoreProvider } from "./SimulationStoreProvider";

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  return (
    <PortfolioStoreProvider>
      <GoalStoreProvider>
        <SimulationStoreProvider>
          <AllocationStoreProvider>
            <ProjectionStoreProvider>{children}</ProjectionStoreProvider>
          </AllocationStoreProvider>
        </SimulationStoreProvider>
      </GoalStoreProvider>
    </PortfolioStoreProvider>
  );
}
