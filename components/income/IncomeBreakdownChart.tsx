"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { ALLOCATION_CHART_COLORS, AllocationDonutChart } from "@/components/dashboard/AllocationDonutChart";
import { totalByCategory } from "@/lib/calculations/income";
import { INCOME_CATEGORY_LABELS } from "@/lib/constants";
import type { IncomeSource } from "@/types/finance";

type Period = "monthly" | "yearly";

interface IncomeBreakdownChartProps {
  sources: IncomeSource[];
  netWorth: number;
  unattributedAmount?: number;
}

export function IncomeBreakdownChart({ sources, netWorth, unattributedAmount = 0 }: IncomeBreakdownChartProps) {
  const [period, setPeriod] = React.useState<Period>("monthly");

  const handleMonthlyClick = React.useCallback(() => setPeriod("monthly"), []);
  const handleYearlyClick = React.useCallback(() => setPeriod("yearly"), []);

  const multiplier = period === "yearly" ? 12 : 1;
  const byCategory = totalByCategory(sources, netWorth);

  const data = Object.entries(byCategory)
    .filter(([, value]) => (value ?? 0) > 0)
    .map(([category, value]) => ({
      name: INCOME_CATEGORY_LABELS[category] ?? category,
      value: (value ?? 0) * multiplier,
    }));

  if (unattributedAmount > 0) {
    data.push({ name: "Unknown source", value: unattributedAmount * multiplier });
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5">
        <Button
          size="sm"
          variant={period === "monthly" ? "secondary" : "outline"}
          className="h-7 px-2.5 text-xs"
          onClick={handleMonthlyClick}
        >
          Monthly
        </Button>
        <Button
          size="sm"
          variant={period === "yearly" ? "secondary" : "outline"}
          className="h-7 px-2.5 text-xs"
          onClick={handleYearlyClick}
        >
          Yearly
        </Button>
      </div>
      <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-2">
        <AllocationDonutChart data={data} />
        {data.length > 0 && (
          <ul className="space-y-2">
            {data.map((item, index) => (
              <li key={item.name} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: ALLOCATION_CHART_COLORS[index % ALLOCATION_CHART_COLORS.length] }}
                  />
                  {item.name}
                </span>
                <CurrencyText value={item.value} compact className="font-medium" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
