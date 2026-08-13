"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAllocationStore } from "@/hooks/useAllocationStore";
import { useGoalStore } from "@/hooks/useGoalStore";
import { usePortfolioStore } from "@/hooks/usePortfolioStore";
import { useSimulationStore } from "@/hooks/useSimulationStore";
import { saveAccounts } from "@/lib/db/accounts.actions";
import { saveAllocation } from "@/lib/db/allocation.actions";
import { saveGoals } from "@/lib/db/goals.actions";
import { saveSettings } from "@/lib/db/settings.actions";
import { demoAccounts, demoAllocation, demoGoal, demoSettings } from "@/lib/seed/demoData";

export function DataManagement() {
  const portfolioStore = usePortfolioStore();
  const goalStore = useGoalStore();
  const simulationStore = useSimulationStore();
  const allocationStore = useAllocationStore();

  const handleReset = React.useCallback(async () => {
    await Promise.all([
      saveAccounts(demoAccounts),
      saveGoals([demoGoal]),
      saveSettings(demoSettings),
      saveAllocation(demoAllocation),
    ]);
    portfolioStore.setAccounts(demoAccounts);
    goalStore.setGoals([demoGoal]);
    simulationStore.setSettings(demoSettings);
    allocationStore.setCustom(demoAllocation);
  }, [portfolioStore, goalStore, simulationStore, allocationStore]);

  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium">Reset to demo data</p>
        <p className="text-xs text-muted-foreground">
          Clears all saved accounts, goals, and settings, then restores the demo profile.
        </p>
      </div>
      <Button variant="outline" size="sm" onClick={handleReset}>
        <RotateCcw className="size-4" />
        Reset
      </Button>
    </div>
  );
}
