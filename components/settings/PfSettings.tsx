"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSimulationState } from "@/hooks/useSimulationState";
import { useSimulationStore } from "@/hooks/useSimulationStore";

export function PfSettings() {
  const store = useSimulationStore();
  const pfAnnualRate = useSimulationState("pfAnnualRate");
  const pfMonthlyContribution = useSimulationState("pfMonthlyContribution");

  const handleRateChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => store.updateAssumption("pfAnnualRate", Number(event.target.value)),
    [store],
  );

  const handleContributionChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) =>
      store.updateAssumption("pfMonthlyContribution", Number(event.target.value)),
    [store],
  );

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-1">
        <Label htmlFor="pf-rate">PF interest rate (%)</Label>
        <Input id="pf-rate" type="number" step="0.05" value={pfAnnualRate} onChange={handleRateChange} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="pf-contribution">Combined monthly PF contribution</Label>
        <Input id="pf-contribution" type="number" value={pfMonthlyContribution} onChange={handleContributionChange} />
      </div>
    </div>
  );
}
