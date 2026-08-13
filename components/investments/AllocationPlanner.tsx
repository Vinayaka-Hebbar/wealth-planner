"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { allocationAmounts, riskLabel, weightedReturn } from "@/lib/calculations/allocation";
import { ALLOCATION_PRESETS } from "@/lib/constants";
import { formatPercent } from "@/lib/format/currency";
import { useAllocationState } from "@/hooks/useAllocationState";
import { useAllocationStore } from "@/hooks/useAllocationStore";
import { useSimulationState } from "@/hooks/useSimulationState";
import { AllocationDonutChart } from "@/components/dashboard/AllocationDonutChart";
import { AllocationSliders } from "./AllocationSliders";

export function AllocationPlanner() {
  const store = useAllocationStore();
  const equity = useAllocationState("equity");
  const debt = useAllocationState("debt");
  const gold = useAllocationState("gold");
  const preset = useAllocationState("preset");
  const monthlySip = useSimulationState("monthlySip");

  const allocation = { equity, debt, gold, preset };
  const amounts = allocationAmounts(allocation, monthlySip);
  const expectedReturn = weightedReturn(allocation);
  const risk = riskLabel(allocation);

  const handlePresetClick = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      store.setPreset(event.currentTarget.dataset.preset as keyof typeof ALLOCATION_PRESETS);
    },
    [store],
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <div>
              <CardDescription>Investment Allocation</CardDescription>
              <CardTitle className="text-base font-medium">Target asset allocation</CardTitle>
            </div>
            <Badge variant="secondary">{risk}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(ALLOCATION_PRESETS) as (keyof typeof ALLOCATION_PRESETS)[]).map((key) => (
              <Button
                key={key}
                size="sm"
                variant={preset === key ? "secondary" : "outline"}
                className="h-7 px-2.5 text-xs capitalize"
                data-preset={key}
                onClick={handlePresetClick}
              >
                {key}
              </Button>
            ))}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <AllocationSliders />
            <AllocationDonutChart
              data={[
                { name: "Equity", value: equity },
                { name: "Debt", value: debt },
                { name: "Gold", value: gold },
              ]}
            />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <p className="text-xs text-muted-foreground">Equity / month</p>
              <CurrencyText value={amounts.equity} compact className="font-semibold" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Debt / month</p>
              <CurrencyText value={amounts.debt} compact className="font-semibold" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Gold / month</p>
              <CurrencyText value={amounts.gold} compact className="font-semibold" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Expected weighted return</p>
              <p className="font-semibold">{formatPercent(expectedReturn)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
