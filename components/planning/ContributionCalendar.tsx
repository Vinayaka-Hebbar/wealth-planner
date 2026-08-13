"use client";

import * as React from "react";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { useProjectionState } from "@/hooks/useProjectionState";
import { useSimulationState } from "@/hooks/useSimulationState";
import { formatMonthYear } from "@/lib/format/date";
import { cn } from "@/lib/utils";

export function ContributionCalendar() {
  const series = useProjectionState("series");
  const monthlySip = useSimulationState("monthlySip");
  const monthlyIncome = useSimulationState("monthlyIncome");
  const monthlyExpenses = useSimulationState("monthlyExpenses");

  const savingsSurplus = Math.max(0, monthlyIncome - monthlyExpenses - monthlySip);
  const visibleMonths = series.slice(0, 12);

  const max = React.useMemo(
    () => Math.max(1, ...visibleMonths.map((r) => monthlySip + savingsSurplus + r.pfContribution)),
    [visibleMonths, monthlySip, savingsSurplus],
  );

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {visibleMonths.map((row) => {
        const total = monthlySip + savingsSurplus + row.pfContribution;
        const intensity = Math.min(1, total / max);
        return (
          <div
            key={row.month}
            className={cn("space-y-1 rounded-lg border p-3")}
            style={{ backgroundColor: `color-mix(in oklch, var(--primary) ${intensity * 18}%, transparent)` }}
          >
            <p className="text-xs font-medium text-muted-foreground">{formatMonthYear(row.date)}</p>
            <p className="font-heading text-sm font-semibold">
              <CurrencyText value={total} compact />
            </p>
            <div className="space-y-0.5 text-xs text-muted-foreground">
              <div className="flex justify-between">
                <span>Savings</span>
                <CurrencyText value={savingsSurplus} compact />
              </div>
              <div className="flex justify-between">
                <span>SIP</span>
                <CurrencyText value={monthlySip} compact />
              </div>
              <div className="flex justify-between">
                <span>PF</span>
                <CurrencyText value={row.pfContribution} compact />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
