"use client";

import * as React from "react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { useIsMounted } from "@/hooks/useIsMounted";
import { projectDepletion } from "@/lib/calculations/passive-income";
import { formatINRCompact } from "@/lib/format/currency";

const chartConfig: ChartConfig = {
  balance: { label: "Portfolio balance", color: "var(--chart-1)" },
};

function formatYearTick(month: number) {
  return `Y${Math.round(month / 12)}`;
}

function formatTooltipValue(value: unknown) {
  return formatINRCompact(Number(value ?? 0));
}

interface PortfolioDepletionChartProps {
  corpus: number;
  annualWithdrawalRatePct: number;
  annualReturnPct: number;
  months: number;
}

export function PortfolioDepletionChart({
  corpus,
  annualWithdrawalRatePct,
  annualReturnPct,
  months,
}: PortfolioDepletionChartProps) {
  const isMounted = useIsMounted();

  const data = React.useMemo(
    () =>
      projectDepletion({ corpus, annualWithdrawalRatePct, annualReturnPct, months }).map((row) => ({
        month: row.month,
        balance: row.balance,
      })),
    [corpus, annualWithdrawalRatePct, annualReturnPct, months],
  );

  const tooltipContent = React.useMemo(
    () => <ChartTooltipContent formatter={formatTooltipValue} />,
    [],
  );

  if (!isMounted) {
    return <div className="h-72 w-full rounded-lg bg-muted/20 animate-pulse" />;
  }

  return (
    <ChartContainer config={chartConfig} initialDimension={{ width: 600, height: 288 }} className="max-h-72 w-full">
      <LineChart data={data} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickFormatter={formatYearTick} tickLine={false} axisLine={false} minTickGap={32} />
        <YAxis tickFormatter={formatTooltipValue} tickLine={false} axisLine={false} width={56} />
        <ChartTooltip content={tooltipContent} />
        <Line type="monotone" dataKey="balance" stroke="var(--color-balance)" strokeWidth={2.5} dot={false} />
      </LineChart>
    </ChartContainer>
  );
}
