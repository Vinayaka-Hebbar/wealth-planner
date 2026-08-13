"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Download, Trash2 } from "lucide-react";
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
import { exportUserData } from "@/lib/db/data-export.actions";
import { clearUserData } from "@/lib/db/onboarding";

export function DataManagement() {
  const router = useRouter();
  const portfolioStore = usePortfolioStore();
  const goalStore = useGoalStore();
  const simulationStore = useSimulationStore();
  const allocationStore = useAllocationStore();

  const [resetOpen, setResetOpen] = React.useState(false);
  const [isClearing, setIsClearing] = React.useState(false);
  const [isExporting, setIsExporting] = React.useState(false);
  const [message, setMessage] = React.useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleExport = React.useCallback(async () => {
    setIsExporting(true);
    setMessage(null);
    try {
      const res = await exportUserData();
      if (res.success && res.data) {
        const jsonStr = JSON.stringify(res.data, null, 2);
        const blob = new Blob([jsonStr], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        const dateStr = new Date().toISOString().split("T")[0];
        a.href = url;
        a.download = `wealth-planner-backup-${dateStr}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setMessage({ type: "success", text: "Financial data exported successfully." });
      } else {
        setMessage({ type: "error", text: res.error || "Failed to export data." });
      }
    } catch {
      setMessage({ type: "error", text: "An error occurred during export." });
    } finally {
      setIsExporting(false);
    }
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
      setResetOpen(false);
      router.push("/onboarding");
      router.refresh();
    } else {
      setIsClearing(false);
    }
  }, [portfolioStore, goalStore, simulationStore, allocationStore, router]);

  return (
    <div className="space-y-6">
      {message && (
        <div
          className={`rounded-lg p-3 text-xs font-medium ${
            message.type === "success"
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
              : "bg-destructive/15 text-destructive border border-destructive/20"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Export Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b">
        <div>
          <p className="text-sm font-medium">Export Portfolio Data</p>
          <p className="text-xs text-muted-foreground">
            Download a full JSON backup of your onboarded accounts, goals, liabilities, and settings.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={handleExport} disabled={isExporting}>
          <Download className="size-4 mr-1.5" />
          {isExporting ? "Exporting..." : "Export (JSON)"}
        </Button>
      </div>

      {/* Clear & Start Over Section */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium">Clear financial data & start over</p>
          <p className="text-xs text-muted-foreground">
            Deletes all saved accounts, goals, and settings, and takes you back to the setup wizard.
          </p>
        </div>

        <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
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
    </div>
  );
}
