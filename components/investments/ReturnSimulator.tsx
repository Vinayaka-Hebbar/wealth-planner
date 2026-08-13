"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fvLumpSum, fvRecurringSip } from "@/lib/calculations/compound";
import { HIGH_RISK_RETURN_RATE, RETURN_SCENARIOS } from "@/lib/constants";
import { useNumberInputChange } from "@/hooks/useNumberInputChange";
import { useSimulationState } from "@/hooks/useSimulationState";
import { ScenarioCard } from "./ScenarioCard";

export function ReturnSimulator() {
  const defaultSip = useSimulationState("monthlySip");
  const defaultDuration = useSimulationState("targetDurationMonths");

  const [initial, setInitial] = React.useState(0);
  const [sip, setSip] = React.useState(defaultSip);
  const [months, setMonths] = React.useState(defaultDuration);
  const [sipStepUp, setSipStepUp] = React.useState(0);
  const [inflation, setInflation] = React.useState(6);
  const [tax, setTax] = React.useState(0);

  const scenarios = React.useMemo(
    () =>
      RETURN_SCENARIOS.map((scenario) => {
        const gross =
          fvLumpSum(initial, scenario.rate, months) +
          fvRecurringSip({
            monthlySip: sip,
            annualRatePct: scenario.rate,
            months,
            annualStepUpPct: sipStepUp,
          });
        const afterTax = gross * (1 - tax / 100);
        return { ...scenario, corpus: afterTax };
      }),
    [initial, sip, months, sipStepUp, tax],
  );

  const inflationAdjusted = (value: number) => value / Math.pow(1 + inflation / 100, months / 12);

  const handleInitialChange = useNumberInputChange(setInitial);
  const handleSipChange = useNumberInputChange(setSip);
  const handleMonthsChange = useNumberInputChange(setMonths);
  const handleSipStepUpChange = useNumberInputChange(setSipStepUp);
  const handleInflationChange = useNumberInputChange(setInflation);
  const handleTaxChange = useNumberInputChange(setTax);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardDescription>Investment Return Simulator</CardDescription>
          <CardTitle className="text-base font-medium">Model compound growth under different assumptions</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="space-y-1">
            <Label htmlFor="sim-initial">Initial investment</Label>
            <Input id="sim-initial" type="number" value={initial} onChange={handleInitialChange} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="sim-sip">Monthly SIP</Label>
            <Input id="sim-sip" type="number" value={sip} onChange={handleSipChange} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="sim-months">Duration (months)</Label>
            <Input id="sim-months" type="number" value={months} onChange={handleMonthsChange} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="sim-stepup">Annual SIP increase (%)</Label>
            <Input id="sim-stepup" type="number" value={sipStepUp} onChange={handleSipStepUpChange} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="sim-inflation">Inflation (%)</Label>
            <Input id="sim-inflation" type="number" value={inflation} onChange={handleInflationChange} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="sim-tax">Tax estimate (%)</Label>
            <Input id="sim-tax" type="number" value={tax} onChange={handleTaxChange} />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {scenarios.map((scenario) => (
          <ScenarioCard
            key={scenario.key}
            label={scenario.label}
            rate={scenario.rate}
            corpus={scenario.corpus}
            warning={scenario.rate === HIGH_RISK_RETURN_RATE && months <= 60}
          />
        ))}
      </div>

      <p className="text-xs text-muted-foreground">
        Inflation-adjusted expected-case corpus (today&apos;s purchasing power):{" "}
        <span className="font-medium text-foreground">
          {Math.round(inflationAdjusted(scenarios[1]?.corpus ?? 0)).toLocaleString("en-IN")}
        </span>
      </p>
    </div>
  );
}
