"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { useCheckedChange } from "@/hooks/useCheckedChange";
import { useNumberInputChange } from "@/hooks/useNumberInputChange";
import { usePortfolioState } from "@/hooks/usePortfolioState";
import { useSimulationState } from "@/hooks/useSimulationState";
import { useSimulationStore } from "@/hooks/useSimulationStore";
import { DEFAULT_EMERGENCY_FUND_MONTHS, EMERGENCY_FUND_MONTH_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function EmergencyFundCard() {
  const store = useSimulationStore();
  const monthlyIncome = useSimulationState("monthlyIncome");
  const monthlySip = useSimulationState("monthlySip");
  const emergencyFundMonths = useSimulationState("emergencyFundMonths");
  const emergencyFundExcluded = useSimulationState("emergencyFundExcluded");
  const liquidNetWorth = usePortfolioState("liquidNetWorth");

  const autoExpenses = Math.max(0, monthlyIncome - monthlySip);
  const [expenses, setExpenses] = React.useState(autoExpenses);

  const handleExpensesChange = useNumberInputChange(setExpenses);
  const handleExcludedChange = useCheckedChange((checked) => store.updateAssumption("emergencyFundExcluded", checked));

  const handleMonthsClick = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      store.updateAssumption("emergencyFundMonths", Number(event.currentTarget.dataset.value));
    },
    [store],
  );

  const monthsCovered = expenses > 0 ? liquidNetWorth / expenses : 0;
  const recommendedReserve = expenses * DEFAULT_EMERGENCY_FUND_MONTHS;

  return (
    <Card>
      <CardHeader>
        <CardDescription>Emergency Fund Planner</CardDescription>
        <CardTitle className="text-base font-medium">How much should I keep in reserve?</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-1">
          <Label htmlFor="ef-expenses">Monthly expenses</Label>
          <Input id="ef-expenses" type="number" value={expenses} onChange={handleExpensesChange} className="w-40" />
          <p className="text-xs text-muted-foreground">
            Estimated from income − savings: <CurrencyText value={autoExpenses} compact />
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {EMERGENCY_FUND_MONTH_OPTIONS.map((months) => (
            <button
              key={months}
              type="button"
              data-value={months}
              onClick={handleMonthsClick}
              className={cn(
                "rounded-lg border p-3 text-left transition-colors",
                emergencyFundMonths === months ? "border-primary bg-primary/5" : "border-border",
              )}
            >
              <p className="text-xs text-muted-foreground">{months} months</p>
              <p className="font-heading text-base font-semibold">
                <CurrencyText value={expenses * months} compact />
              </p>
            </button>
          ))}
        </div>

        <div className="rounded-lg bg-muted/50 p-3 text-sm">
          <p>
            Recommended reserve: <span className="font-medium">{formatMonths(DEFAULT_EMERGENCY_FUND_MONTHS)}</span> —{" "}
            <CurrencyText value={recommendedReserve} compact className="font-medium" />
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Current liquid coverage: {monthsCovered.toFixed(1)} months (<CurrencyText value={liquidNetWorth} compact />)
          </p>
        </div>

        <label className="flex items-center justify-between gap-4 rounded-lg border p-3">
          <div>
            <p className="text-sm font-medium">Exclude reserve from goal projections</p>
            <p className="text-xs text-muted-foreground">
              Keep emergency funds out of aggressive investment growth projections.
            </p>
          </div>
          <Switch checked={emergencyFundExcluded} onCheckedChange={handleExcludedChange} />
        </label>
      </CardContent>
    </Card>
  );
}

function formatMonths(months: number) {
  return `${months} months`;
}
