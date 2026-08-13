"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useAllocationStore } from "@/hooks/useAllocationStore";
import { useGoalStore } from "@/hooks/useGoalStore";
import { usePortfolioStore } from "@/hooks/usePortfolioStore";
import { useSimulationStore } from "@/hooks/useSimulationStore";
import { clearUserData } from "@/lib/db/onboarding";

export function DataManagement() {
  const router = useRouter();
  const portfolioStore = usePortfolioStore();
  const goalStore = useGoalStore();
  const simulationStore = useSimulationStore();
  const allocationStore = useAllocationStore();

  const [open, setOpen] = React.useState(false);
  const [isClearing, setIsClearing] = React.useState(false);

  const handleOpenChange = React.useCallback((nextOpen: boolean) => {
    setOpen(nextOpen);
  }, []);

  const handleConfirmReset = React.useCallback(async () => {
    setIsClearing(true);
    const res = await clearUserData();
    if (res.success) {
      portfolioStore.setAccounts([]);
      goalStore.setGoals([]);
      simulationStore.setSettings({
        monthlyIncome: 0,
        monthlyExpenses: 0,
        monthlySip: 0,
        annualSalaryGrowth: 0,
        annualSipGrowth: 0,
        investmentReturn: 10,
        pfMonthlyContribution: 0,
        pfAnnualRate: 8.25,
        inflation: 6,
        taxRate: 0,
        targetAmount: 0,
        targetDurationMonths: 36,
        emergencyFundMonths: 6,
        emergencyFundExcluded: false,
      });
      allocationStore.setCustom({ equity: 60, debt: 30, gold: 10, preset: "balanced" });
      setOpen(false);
      router.push("/onboarding");
      router.refresh();
    } else {
      setIsClearing(false);
    }
  }, [portfolioStore, goalStore, simulationStore, allocationStore, router]);

  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium">Clear financial data & start over</p>
        <p className="text-xs text-muted-foreground">
          Deletes all saved accounts, goals, and settings, and takes you back to the setup wizard.
        </p>
      </div>

      <AlertDialog open={open} onOpenChange={handleOpenChange}>
        <AlertDialogTrigger render={<Button variant="destructive" size="sm" />}>
          <Trash2 className="size-4 mr-1.5" />
          Reset Data
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset All Financial Data?</AlertDialogTitle>
            <AlertDialogDescription>
              This action will permanently delete all your saved accounts, goals, simulation settings, and allocation targets from the database and take you back to the setup wizard. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleConfirmReset} disabled={isClearing}>
              {isClearing ? "Clearing..." : "Yes, Reset Everything"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
