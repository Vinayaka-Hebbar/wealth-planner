"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { fvRecurringSip, requiredAnnualStepUp } from "@/lib/calculations/compound";
import { SIP_STEP_UP_OPTIONS } from "@/lib/constants";
import { formatPercent } from "@/lib/format/currency";
import { useNumberInputChange } from "@/hooks/useNumberInputChange";
import { useSimulationState } from "@/hooks/useSimulationState";
import { StepUpSipTable } from "./StepUpSipTable";

export function StepUpSipPlanner() {
  const defaultSip = useSimulationState("monthlySip");
  const defaultDuration = useSimulationState("targetDurationMonths");
  const defaultReturn = useSimulationState("investmentReturn");
  const targetAmount = useSimulationState("targetAmount");

  const [monthlySip, setMonthlySip] = React.useState(defaultSip);
  const [months, setMonths] = React.useState(defaultDuration);
  const [annualReturn, setAnnualReturn] = React.useState(defaultReturn);
  const [stepUp, setStepUp] = React.useState<number>(10);

  const finalCorpus = fvRecurringSip({
    monthlySip,
    annualRatePct: annualReturn,
    months,
    annualStepUpPct: stepUp,
  });

  const requiredStepUp = React.useMemo(
    () =>
      requiredAnnualStepUp({
        monthlySip,
        annualRatePct: annualReturn,
        months,
        targetFv: targetAmount,
      }),
    [monthlySip, annualReturn, months, targetAmount],
  );

  const handleSipChange = useNumberInputChange(setMonthlySip);
  const handleMonthsChange = useNumberInputChange(setMonths);
  const handleReturnChange = useNumberInputChange(setAnnualReturn);
  const handleStepUpChange = useNumberInputChange(setStepUp);

  const handleStepUpOptionClick = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => setStepUp(Number(event.currentTarget.dataset.value)),
    [],
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardDescription>Step-Up SIP Planner</CardDescription>
          <CardTitle className="text-base font-medium">Increase your SIP every year</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="space-y-1">
              <Label htmlFor="stepup-sip">Current SIP</Label>
              <Input id="stepup-sip" type="number" value={monthlySip} onChange={handleSipChange} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="stepup-months">Duration (months)</Label>
              <Input id="stepup-months" type="number" value={months} onChange={handleMonthsChange} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="stepup-return">Annual return (%)</Label>
              <Input id="stepup-return" type="number" value={annualReturn} onChange={handleReturnChange} />
            </div>
            <div className="space-y-1">
              <Label>Annual increase</Label>
              <div className="flex flex-wrap gap-1.5">
                {SIP_STEP_UP_OPTIONS.map((opt) => (
                  <Button
                    key={opt}
                    type="button"
                    size="sm"
                    variant={stepUp === opt ? "secondary" : "outline"}
                    className="h-7 px-2 text-xs"
                    data-value={opt}
                    onClick={handleStepUpOptionClick}
                  >
                    {opt}%
                  </Button>
                ))}
                <Input type="number" className="h-7 w-16" value={stepUp} onChange={handleStepUpChange} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Final corpus</p>
              <p className="font-heading text-xl font-semibold">
                <CurrencyText value={finalCorpus} />
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">
                Required annual increase to reach <CurrencyText value={targetAmount} compact />
              </p>
              <p className="font-heading text-xl font-semibold">
                {requiredStepUp === null ? "Not achievable" : formatPercent(requiredStepUp)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium">Year-by-year SIP</CardTitle>
        </CardHeader>
        <CardContent>
          <StepUpSipTable monthlySip={monthlySip} annualStepUpPct={stepUp} years={Math.ceil(months / 12)} />
        </CardContent>
      </Card>
    </div>
  );
}
