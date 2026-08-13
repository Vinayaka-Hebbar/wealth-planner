"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNumberInputChange } from "@/hooks/useNumberInputChange";
import { useSimulationState } from "@/hooks/useSimulationState";
import { useSimulationStore } from "@/hooks/useSimulationStore";

export function GoalSettings() {
  const store = useSimulationStore();
  const targetAmount = useSimulationState("targetAmount");
  const targetDurationMonths = useSimulationState("targetDurationMonths");

  const handleTargetChange = useNumberInputChange((value) => store.updateAssumption("targetAmount", value));
  const handleDurationChange = useNumberInputChange((value) =>
    store.updateAssumption("targetDurationMonths", value),
  );

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-1">
        <Label htmlFor="goal-target">Target corpus</Label>
        <Input id="goal-target" type="number" value={targetAmount} onChange={handleTargetChange} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="goal-duration">Target duration (months)</Label>
        <Input id="goal-duration" type="number" value={targetDurationMonths} onChange={handleDurationChange} />
      </div>
    </div>
  );
}
