"use client";

import * as React from "react";
import { Area, AreaChart, CartesianGrid, Line, ReferenceLine, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatINRCompact } from "@/lib/format/currency";
import { useProjectionState } from "@/hooks/useProjectionState";
import { useProjectionStore } from "@/hooks/useProjectionStore";
import { useSimulationState } from "@/hooks/useSimulationState";
import { useIsMounted } from "@/hooks/useIsMounted";
import type { VisibleLines } from "@/stores/projection/ProjectionStore";

const chartConfig: ChartConfig = {
  contributions: { label: "Contributions", color: "var(--chart-1)" },
  growth: { label: "Investment Growth", color: "var(--chart-2)" },
  pf: { label: "PF", color: "var(--chart-3)" },
  total: { label: "Total Wealth", color: "var(--chart-4)" },
};

const TOGGLES: { key: keyof VisibleLines; label: string }[] = [
  { key: "contributions", label: "Contributions" },
  { key: "growth", label: "Investment Returns" },
  { key: "pf", label: "PF" },
  { key: "total", label: "Total Wealth" },
  { key: "goalLine", label: "Goal Line" },
];

function formatMonthTick(month: number) {
  return `M${month}`;
}

function formatCurrencyTick(value: number) {
  return formatINRCompact(value);
}

interface TooltipPayloadItem {
  name: string;
  value: number;
  color: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: number;
}

function CustomChartTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg border bg-background px-3 py-2 text-xs shadow-md space-y-1.5 min-w-48">
      <p className="font-medium text-muted-foreground pb-1 border-b">Month {label}</p>
      <div className="space-y-1">
        {payload.map((entry) => {
          const key = String(entry.name);
          const nameLabel = chartConfig[key as keyof typeof chartConfig]?.label ?? key;
          return (
            <div key={key} className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <span className="size-2 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                {nameLabel}:
              </span>
              <span className="font-semibold tabular-nums text-foreground">
                {formatINRCompact(Number(entry.value ?? 0))}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function GoalProgressChart() {
  const isMounted = useIsMounted();
  const series = useProjectionState("series");
  const visibleLines = useProjectionState("visibleLines");
  const targetAmount = useSimulationState("targetAmount");
  const projectionStore = useProjectionStore();

  const handleToggleClick = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const key = event.currentTarget.dataset.key as keyof VisibleLines;
      if (key) {
        projectionStore.toggleLine(key);
      }
    },
    [projectionStore],
  );

  const chartData = React.useMemo(() => {
    const rows: { month: number; contributions: number; growth: number; pf: number; total: number }[] = [];

    series.reduce(
      (acc, row) => {
        const contributions = acc.contributions + row.investedContribution + row.pfContribution;
        const growth = acc.growth + row.investedReturn + row.pfInterest;
        rows.push({ month: row.month, contributions, growth, pf: row.pfBalance, total: row.endingBalance });
        return { contributions, growth };
      },
      { contributions: 0, growth: 0 },
    );

    return rows;
  }, [series]);

  const yMax = React.useMemo(() => {
    const maxData = Math.max(0, ...chartData.map((d) => d.total));
    return Math.max(targetAmount, maxData);
  }, [targetAmount, chartData]);

  if (!isMounted) {
    return <div className="h-80 w-full rounded-lg bg-muted/20 animate-pulse" />;
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {TOGGLES.map((toggle) => (
          <Button
            key={toggle.key}
            size="sm"
            variant={visibleLines[toggle.key] ? "secondary" : "outline"}
            data-key={toggle.key}
            onClick={handleToggleClick}
            className={cn("h-7 px-2.5 text-xs")}
          >
            {toggle.label}
          </Button>
        ))}
      </div>
      <ChartContainer config={chartConfig} initialDimension={{ width: 600, height: 320 }} className="max-h-80 w-full">
        <AreaChart data={chartData} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="month" tickFormatter={formatMonthTick} tickLine={false} axisLine={false} minTickGap={24} />
          <YAxis
            domain={[0, yMax > 0 ? yMax : 1000]}
            tickFormatter={formatCurrencyTick}
            tickLine={false}
            axisLine={false}
            width={56}
          />
          <ChartTooltip content={<CustomChartTooltip />} />
          {visibleLines.contributions && (
            <Area
              type="monotone"
              dataKey="contributions"
              stroke="var(--color-contributions)"
              fill="var(--color-contributions)"
              fillOpacity={0.15}
              strokeWidth={2}
            />
          )}
          {visibleLines.growth && (
            <Area
              type="monotone"
              dataKey="growth"
              stroke="var(--color-growth)"
              fill="var(--color-growth)"
              fillOpacity={0.15}
              strokeWidth={2}
            />
          )}
          {visibleLines.pf && (
            <Line type="monotone" dataKey="pf" stroke="var(--color-pf)" strokeWidth={2} dot={false} />
          )}
          {visibleLines.total && (
            <Line type="monotone" dataKey="total" stroke="var(--color-total)" strokeWidth={2.5} dot={false} />
          )}
          {visibleLines.goalLine && (
            <ReferenceLine
              y={targetAmount}
              stroke="var(--destructive)"
              strokeDasharray="4 4"
              label={{ value: "Target", position: "insideTopRight", fill: "var(--destructive)", fontSize: 11 }}
            />
          )}
        </AreaChart>
      </ChartContainer>
    </div>
  );
}
