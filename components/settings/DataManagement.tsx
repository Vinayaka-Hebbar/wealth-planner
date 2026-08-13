"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePortfolioStore } from "@/hooks/usePortfolioStore";
import { useGoalStore } from "@/hooks/useGoalStore";
import { useSimulationStore } from "@/hooks/useSimulationStore";
import { useAllocationStore } from "@/hooks/useAllocationStore";
import { clearAll } from "@/lib/indexeddb/db";
import { demoAccounts, demoAllocation, demoGoal, demoSettings } from "@/lib/seed/demoData";

export function DataManagement() {
  const portfolioStore = usePortfolioStore();
  const goalStore = useGoalStore();
  const simulationStore = useSimulationStore();
  const allocationStore = useAllocationStore();

  const handleReset = React.useCallback(async () => {
    await clearAll();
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
