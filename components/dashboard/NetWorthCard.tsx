"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { usePortfolioState } from "@/hooks/usePortfolioState";
import { ACCOUNT_TYPE_LABELS } from "@/lib/constants";
import { AllocationDonutChart } from "./AllocationDonutChart";

export function NetWorthCard() {
  const netWorth = usePortfolioState("netWorth");
  const totalByType = usePortfolioState("totalByType");

  const breakdown = Object.entries(totalByType)
    .filter(([, value]) => (value ?? 0) > 0)
    .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
    .map(([type, value]) => ({
      name: ACCOUNT_TYPE_LABELS[type] ?? type,
      value: value ?? 0,
    }));

  return (
    <Card>
      <CardHeader>
        <CardDescription>Current Net Worth</CardDescription>
        <CardTitle className="font-heading text-3xl font-semibold">
          <CurrencyText value={netWorth} />
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 items-center gap-4 md:grid-cols-2">
        <AllocationDonutChart data={breakdown} />
        <ul className="space-y-2">
          {breakdown.map((item) => (
            <li key={item.name} className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{item.name}</span>
              <CurrencyText value={item.value} className="font-medium" />
            </li>
          ))}
          {breakdown.length === 0 && (
            <li className="text-sm text-muted-foreground">Add an account to see your breakdown.</li>
          )}
        </ul>
      </CardContent>
    </Card>
  );
}
