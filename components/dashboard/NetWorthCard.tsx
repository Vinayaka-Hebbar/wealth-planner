"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { useLiabilityState } from "@/hooks/useLiabilityState";
import { usePortfolioState } from "@/hooks/usePortfolioState";
import { ACCOUNT_TYPE_LABELS } from "@/lib/constants";
import { AllocationDonutChart } from "./AllocationDonutChart";

export function NetWorthCard() {
  const totalAssets = usePortfolioState("netWorth");
  const totalDebt = useLiabilityState("totalOutstandingDebt");
  const totalByType = usePortfolioState("totalByType");
  const accounts = usePortfolioState("accounts");

  const netWorth = totalAssets - totalDebt;

  const breakdown = Object.entries(totalByType)
    .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
    .map(([type, value]) => ({
      name: ACCOUNT_TYPE_LABELS[type] ?? type,
      value: value ?? 0,
    }));

  const activeBreakdown = breakdown.filter((item) => item.value > 0);
  const displayBreakdown = activeBreakdown.length > 0 ? activeBreakdown : breakdown;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardDescription>Current Net Worth (Assets − Liabilities)</CardDescription>
          {totalDebt > 0 && (
            <span className="text-xs font-medium text-destructive bg-destructive/10 px-2 py-0.5 rounded">
              Debt: <CurrencyText value={totalDebt} />
            </span>
          )}
        </div>
        <CardTitle className="font-heading text-3xl font-semibold">
          <CurrencyText value={netWorth} />
        </CardTitle>
      </CardHeader>
      <CardContent>
        {accounts.length === 0 ? (
          <div className="flex h-44 items-center justify-center text-sm text-muted-foreground">
            No accounts added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-2">
            <AllocationDonutChart data={breakdown} />
            <ul className="space-y-2">
              {displayBreakdown.map((item) => (
                <li key={item.name} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{item.name}</span>
                  <CurrencyText value={item.value} className="font-medium" />
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
