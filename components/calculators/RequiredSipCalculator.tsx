"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { useNumberInputChange } from "@/hooks/useNumberInputChange";
import { useSimulationState } from "@/hooks/useSimulationState";
import { requiredMonthlyContribution } from "@/lib/calculations/goal";

export function RequiredSipCalculator() {
  const defaultTarget = useSimulationState("targetAmount");
  const defaultCurrent = useSimulationState("monthlySip");
  const defaultDuration = useSimulationState("targetDurationMonths");
  const defaultReturn = useSimulationState("investmentReturn");

  const [targetAmount, setTargetAmount] = React.useState(defaultTarget);
  const [currentBalance, setCurrentBalance] = React.useState(0);
  const [years, setYears] = React.useState(defaultDuration / 12);
  const [expectedReturn, setExpectedReturn] = React.useState(defaultReturn);
  const [currentSip, setCurrentSip] = React.useState(defaultCurrent);

  const handleTargetChange = useNumberInputChange(setTargetAmount);
  const handleCurrentBalanceChange = useNumberInputChange(setCurrentBalance);
  const handleYearsChange = useNumberInputChange(setYears);
  const handleReturnChange = useNumberInputChange(setExpectedReturn);
  const handleCurrentSipChange = useNumberInputChange(setCurrentSip);

  const months = Math.round(years * 12);

  const additionalRequired = React.useMemo(
    () =>
      requiredMonthlyContribution({
        targetAmount,
        currentAmount: currentBalance,
        months,
        annualReturnPct: expectedReturn,
        existingRecurringFv: 0,
      }),
    [targetAmount, currentBalance, months, expectedReturn],
  );

  const requiredSip = currentSip + additionalRequired;
  const gap = Math.max(0, requiredSip - currentSip);

  return (
    <Card>
      <CardHeader>
        <CardDescription>Required SIP Calculator</CardDescription>
        <CardTitle className="text-base font-medium">How much do I need to invest monthly?</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="space-y-1">
            <Label htmlFor="req-target">Target corpus</Label>
            <Input id="req-target" type="number" value={targetAmount} onChange={handleTargetChange} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="req-current-balance">Current balance</Label>
            <Input id="req-current-balance" type="number" value={currentBalance} onChange={handleCurrentBalanceChange} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="req-years">Years</Label>
            <Input id="req-years" type="number" value={years} onChange={handleYearsChange} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="req-return">Expected return (%)</Label>
            <Input id="req-return" type="number" step="0.5" value={expectedReturn} onChange={handleReturnChange} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="req-current-sip">Current SIP / recurring contribution</Label>
            <Input id="req-current-sip" type="number" value={currentSip} onChange={handleCurrentSipChange} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 rounded-lg bg-muted/50 p-3">
          <div>
            <p className="text-xs text-muted-foreground">Current SIP</p>
            <p className="font-heading text-lg font-semibold">
              <CurrencyText value={currentSip} compact />
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Required SIP</p>
            <p className="font-heading text-lg font-semibold">
              <CurrencyText value={requiredSip} compact />
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Monthly gap</p>
            <p className="font-heading text-lg font-semibold">
              <CurrencyText value={gap} compact />
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
