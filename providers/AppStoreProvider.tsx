"use client";

import * as React from "react";
import type { FinancialAccount, IncomeSource, InvestmentGoal, LoanLiability, SimulationSettings } from "@/types/finance";
import { AllocationStoreProvider } from "./AllocationStoreProvider";
import { GoalStoreProvider } from "./GoalStoreProvider";
import { IncomeSettingsSync } from "./IncomeSettingsSync";
import { IncomeStoreProvider } from "./IncomeStoreProvider";
import { LiabilityStoreProvider } from "./LiabilityStoreProvider";
import { PortfolioStoreProvider } from "./PortfolioStoreProvider";
import { ProjectionStoreProvider } from "./ProjectionStoreProvider";
import { SimulationStoreProvider } from "./SimulationStoreProvider";

export interface AppStoreInitialData {
  accounts: FinancialAccount[];
  goals: InvestmentGoal[];
  settings: SimulationSettings | null;
  liabilities: LoanLiability[];
  incomeSources: IncomeSource[];
}

export interface AppStoreProviderProps {
  children: React.ReactNode;
  initialData: AppStoreInitialData;
}

export function AppStoreProvider({ children, initialData }: AppStoreProviderProps) {
  return (
    <PortfolioStoreProvider initialAccounts={initialData.accounts}>
      <LiabilityStoreProvider initialLiabilities={initialData.liabilities}>
        <IncomeStoreProvider initialIncomeSources={initialData.incomeSources}>
          <GoalStoreProvider initialGoals={initialData.goals}>
            <SimulationStoreProvider initialSettings={initialData.settings}>
              <IncomeSettingsSync />
              <AllocationStoreProvider>
                <ProjectionStoreProvider>{children}</ProjectionStoreProvider>
              </AllocationStoreProvider>
            </SimulationStoreProvider>
          </GoalStoreProvider>
        </IncomeStoreProvider>
      </LiabilityStoreProvider>
    </PortfolioStoreProvider>
  );
}
