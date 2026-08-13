"use client";

import * as React from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useSimulationAssumptionChange } from "@/hooks/useSimulationAssumptionChange";
import { useSimulationState } from "@/hooks/useSimulationState";
import { useSimulationStore } from "@/hooks/useSimulationStore";
import { useUiState } from "@/hooks/useUiState";
import { useUiStore } from "@/hooks/useUiStore";
import { getSettings } from "@/lib/db/settings.actions";
import { WhatIfControl } from "./WhatIfControl";

export function WhatIfPanel() {
  const uiStore = useUiStore();
  const open = useUiState("whatIfPanelOpen");
  const simulationStore = useSimulationStore();
  const settings = useSimulationState("settings");

  const handleOpenChange = React.useCallback((o: boolean) => uiStore.setWhatIfPanelOpen(o), [uiStore]);

  const handleReset = React.useCallback(async () => {
    const saved = await getSettings();
    if (saved) {
      simulationStore.setSettings(saved);
    }
  }, [simulationStore]);

  const handleIncomeChange = useSimulationAssumptionChange("monthlyIncome");
  const handleExpensesChange = useSimulationAssumptionChange("monthlyExpenses");
  const handleSipChange = useSimulationAssumptionChange("monthlySip");
  const handleSalaryGrowthChange = useSimulationAssumptionChange("annualSalaryGrowth");
  const handleSipGrowthChange = useSimulationAssumptionChange("annualSipGrowth");
  const handleReturnChange = useSimulationAssumptionChange("investmentReturn");
  const handlePfContributionChange = useSimulationAssumptionChange("pfMonthlyContribution");
  const handlePfRateChange = useSimulationAssumptionChange("pfAnnualRate");
  const handleInflationChange = useSimulationAssumptionChange("inflation");
  const handleTargetChange = useSimulationAssumptionChange("targetAmount");
  const handleDurationChange = useSimulationAssumptionChange("targetDurationMonths");

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent side="right" className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>What-If Simulation</SheetTitle>
          <SheetDescription>
            Adjust assumptions to instantly see how your projections change.
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-5 px-4 pb-6">
          <WhatIfControl
            id="whatif-income"
            label="Monthly income"
            value={settings.monthlyIncome}
            onChange={handleIncomeChange}
            min={0}
            max={1_000_000}
            step={5000}
            suffix="₹/mo"
          />
          <WhatIfControl
            id="whatif-expenses"
            label="Monthly expenses"
            value={settings.monthlyExpenses}
            onChange={handleExpensesChange}
            min={0}
            max={500_000}
            step={1000}
            suffix="₹/mo"
          />
          <WhatIfControl
            id="whatif-sip"
            label="Monthly SIP"
            value={settings.monthlySip}
            onChange={handleSipChange}
            min={0}
            max={500_000}
            step={1000}
            suffix="₹/mo"
          />
          <WhatIfControl
            id="whatif-salary-growth"
            label="Yearly salary growth"
            value={settings.annualSalaryGrowth}
            onChange={handleSalaryGrowthChange}
            min={0}
            max={30}
            step={1}
            suffix="%"
          />
          <WhatIfControl
            id="whatif-sip-growth"
            label="Yearly SIP growth"
            value={settings.annualSipGrowth}
            onChange={handleSipGrowthChange}
            min={0}
            max={30}
            step={1}
            suffix="%"
          />
          <WhatIfControl
            id="whatif-return"
            label="Investment return"
            value={settings.investmentReturn}
            onChange={handleReturnChange}
            min={0}
            max={20}
            step={0.5}
            suffix="%"
          />
          <WhatIfControl
            id="whatif-pf-contribution"
            label="PF contribution"
            value={settings.pfMonthlyContribution}
            onChange={handlePfContributionChange}
            min={0}
            max={100_000}
            step={500}
            suffix="₹/mo"
          />
          <WhatIfControl
            id="whatif-pf-rate"
            label="PF rate"
            value={settings.pfAnnualRate}
            onChange={handlePfRateChange}
            min={0}
            max={15}
            step={0.05}
            suffix="%"
          />
          <WhatIfControl
            id="whatif-inflation"
            label="Inflation"
            value={settings.inflation}
            onChange={handleInflationChange}
            min={0}
            max={15}
            step={0.5}
            suffix="%"
          />
          <WhatIfControl
            id="whatif-target"
            label="Target amount"
            value={settings.targetAmount}
            onChange={handleTargetChange}
            min={1_000_000}
            max={100_000_000}
            step={500_000}
            suffix="₹"
          />
          <WhatIfControl
            id="whatif-duration"
            label="Target duration"
            value={settings.targetDurationMonths}
            onChange={handleDurationChange}
            min={6}
            max={360}
            step={1}
            suffix="months"
          />
          <Button variant="outline" onClick={handleReset}>
            Reset What-If adjustments
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
