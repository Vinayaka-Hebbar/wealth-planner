"use client";

import * as React from "react";
import type { FinancialAccount, InvestmentGoal, LoanLiability, SimulationSettings } from "@/types/finance";
import { AllocationStoreProvider } from "./AllocationStoreProvider";
import { GoalStoreProvider } from "./GoalStoreProvider";
import { LiabilityStoreProvider } from "./LiabilityStoreProvider";
import { PortfolioStoreProvider } from "./PortfolioStoreProvider";
import { ProjectionStoreProvider } from "./ProjectionStoreProvider";
import { SimulationStoreProvider } from "./SimulationStoreProvider";

export interface AppStoreInitialData {
  accounts: FinancialAccount[];
  goals: InvestmentGoal[];
  settings: SimulationSettings | null;
  liabilities: LoanLiability[];
}

export interface AppStoreProviderProps {
  children: React.ReactNode;
  initialData: AppStoreInitialData;
}

export function AppStoreProvider({ children, initialData }: AppStoreProviderProps) {
  return (
    <PortfolioStoreProvider initialAccounts={initialData.accounts}>
      <LiabilityStoreProvider initialLiabilities={initialData.liabilities}>
        <GoalStoreProvider initialGoals={initialData.goals}>
          <SimulationStoreProvider initialSettings={initialData.settings}>
            <AllocationStoreProvider>
              <ProjectionStoreProvider>{children}</ProjectionStoreProvider>
            </AllocationStoreProvider>
          </SimulationStoreProvider>
        </GoalStoreProvider>
      </LiabilityStoreProvider>
    </PortfolioStoreProvider>
  );
}
