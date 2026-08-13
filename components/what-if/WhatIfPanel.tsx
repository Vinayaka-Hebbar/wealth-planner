"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useDraftAssumptionChange } from "@/hooks/useDraftAssumptionChange";
import { useIncomeState } from "@/hooks/useIncomeState";
import { useSimulationState } from "@/hooks/useSimulationState";
import { useSimulationStore } from "@/hooks/useSimulationStore";
import { useUiState } from "@/hooks/useUiState";
import { useUiStore } from "@/hooks/useUiStore";
import { getSettings } from "@/lib/db/settings.actions";
import type { SimulationSettings } from "@/types/finance";
import { WhatIfControl } from "./WhatIfControl";

export function WhatIfPanel() {
  const uiStore = useUiStore();
  const open = useUiState("whatIfPanelOpen");

  const handleOpenChange = React.useCallback((o: boolean) => uiStore.setWhatIfPanelOpen(o), [uiStore]);

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent side="right" className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>What-If Simulation</SheetTitle>
          <SheetDescription>Adjust assumptions, then click Update to see how your projections change.</SheetDescription>
        </SheetHeader>
        {open && <WhatIfPanelForm />}
      </SheetContent>
    </Sheet>
  );
}

function WhatIfPanelForm() {
  const simulationStore = useSimulationStore();
  const settings = useSimulationState("settings");
  const incomeSources = useIncomeState("incomeSources");

  const [draft, setDraft] = React.useState<SimulationSettings>(settings);
  const [isUpdating, setIsUpdating] = React.useState(false);
  const [isResetting, setIsResetting] = React.useState(false);
  const incomeManagedElsewhere = incomeSources.length > 0;

  const handleUpdate = React.useCallback(() => {
    setIsUpdating(true);
    simulationStore.setSettings(draft);
    setTimeout(() => {
      setIsUpdating(false);
    }, 400);
  }, [simulationStore, draft]);

  const handleReset = React.useCallback(async () => {
    setIsResetting(true);
    try {
      const saved = await getSettings();
      const target = saved ?? simulationStore.getOnboardedSettings();
      simulationStore.setOnboardedSettings(target);
      setDraft(target);
    } finally {
      setIsResetting(false);
    }
  }, [simulationStore]);

  const handleIncomeChange = useDraftAssumptionChange("monthlyIncome", setDraft);
  const handleExpensesChange = useDraftAssumptionChange("monthlyExpenses", setDraft);
  const handleSipChange = useDraftAssumptionChange("monthlySip", setDraft);
  const handleSalaryGrowthChange = useDraftAssumptionChange("annualSalaryGrowth", setDraft);
  const handleSipGrowthChange = useDraftAssumptionChange("annualSipGrowth", setDraft);
  const handleReturnChange = useDraftAssumptionChange("investmentReturn", setDraft);
  const handlePfContributionChange = useDraftAssumptionChange("pfMonthlyContribution", setDraft);
  const handlePfRateChange = useDraftAssumptionChange("pfAnnualRate", setDraft);
  const handleInflationChange = useDraftAssumptionChange("inflation", setDraft);
  const handleTargetChange = useDraftAssumptionChange("targetAmount", setDraft);
  const handleDurationChange = useDraftAssumptionChange("targetDurationMonths", setDraft);

  return (
    <div className="flex flex-col gap-5 px-4 pb-6">
      <WhatIfControl
        id="whatif-income"
        label="Monthly income"
        value={draft.monthlyIncome}
        onChange={handleIncomeChange}
        min={0}
        max={1_000_000}
        step={5000}
        suffix="₹/mo"
        disabled={incomeManagedElsewhere}
        hint="Managed by Income Sources — edit your sources there."
      />
      <WhatIfControl
        id="whatif-expenses"
        label="Monthly expenses"
        value={draft.monthlyExpenses}
        onChange={handleExpensesChange}
        min={0}
        max={500_000}
        step={1000}
        suffix="₹/mo"
      />
      <WhatIfControl
        id="whatif-sip"
        label="Monthly SIP"
        value={draft.monthlySip}
        onChange={handleSipChange}
        min={0}
        max={500_000}
        step={1000}
        suffix="₹/mo"
      />
      <WhatIfControl
        id="whatif-salary-growth"
        label="Yearly salary growth"
        value={draft.annualSalaryGrowth}
        onChange={handleSalaryGrowthChange}
        min={0}
        max={30}
        step={1}
        suffix="%"
      />
      <WhatIfControl
        id="whatif-sip-growth"
        label="Yearly SIP growth"
        value={draft.annualSipGrowth}
        onChange={handleSipGrowthChange}
        min={0}
        max={30}
        step={1}
        suffix="%"
      />
      <WhatIfControl
        id="whatif-return"
        label="Investment return"
        value={draft.investmentReturn}
        onChange={handleReturnChange}
        min={0}
        max={20}
        step={0.5}
        suffix="%"
      />
      <WhatIfControl
        id="whatif-pf-contribution"
        label="PF contribution"
        value={draft.pfMonthlyContribution}
        onChange={handlePfContributionChange}
        min={0}
        max={100_000}
        step={500}
        suffix="₹/mo"
      />
      <WhatIfControl
        id="whatif-pf-rate"
        label="PF rate"
        value={draft.pfAnnualRate}
        onChange={handlePfRateChange}
        min={0}
        max={15}
        step={0.05}
        suffix="%"
      />
      <WhatIfControl
        id="whatif-inflation"
        label="Inflation"
        value={draft.inflation}
        onChange={handleInflationChange}
        min={0}
        max={15}
        step={0.5}
        suffix="%"
      />
      <WhatIfControl
        id="whatif-target"
        label="Target amount"
        value={draft.targetAmount}
        onChange={handleTargetChange}
        min={1_000_000}
        max={100_000_000}
        step={500_000}
        suffix="₹"
      />
      <WhatIfControl
        id="whatif-duration"
        label="Target duration"
        value={draft.targetDurationMonths}
        onChange={handleDurationChange}
        min={6}
        max={360}
        step={1}
        suffix="months"
      />
      <div className="flex flex-col gap-2">
        <Button onClick={handleUpdate} disabled={isUpdating || isResetting}>
          {isUpdating ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
          Update
        </Button>
        <Button variant="outline" onClick={handleReset} disabled={isUpdating || isResetting}>
          {isResetting ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
          Reset What-If adjustments
        </Button>
      </div>
    </div>
  );
}
