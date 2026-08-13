"use client";

import * as React from "react";
import { format } from "date-fns";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import { useIsMounted } from "@/hooks/useIsMounted";
import { buildCareerTimeline } from "@/lib/calculations/career";
import { formatINRCompact } from "@/lib/format/currency";
import type { CareerEntry } from "@/types/finance";

const chartConfig: ChartConfig = {
  monthlySalary: { label: "Monthly salary", color: "var(--chart-1)" },
};

function formatMonthTick(iso: string) {
  return format(new Date(iso), "MMM yy");
}

function formatCurrencyTick(value: number) {
  return formatINRCompact(value);
}

interface TooltipPayloadItem {
  payload: { date: string; company: string; monthlySalary: number };
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}

function CustomChartTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="rounded-lg border bg-background px-3 py-2 text-xs shadow-md space-y-1 min-w-40">
      <p className="font-medium text-muted-foreground">{format(new Date(point.date), "MMM yyyy")}</p>
      <p className="text-muted-foreground">{point.company}</p>
      <p className="font-semibold tabular-nums text-foreground">{formatINRCompact(point.monthlySalary)}</p>
    </div>
  );
}

interface CareerGrowthChartProps {
  entries: CareerEntry[];
  companyFilter: string;
}

export function CareerGrowthChart({ entries, companyFilter }: CareerGrowthChartProps) {
  const isMounted = useIsMounted();

  const timeline = React.useMemo(() => {
    const points = buildCareerTimeline(entries);
    return companyFilter === "all" ? points : points.filter((p) => p.company === companyFilter);
  }, [entries, companyFilter]);

  if (!isMounted) {
    return <div className="h-72 w-full rounded-lg bg-muted/20 animate-pulse" />;
  }

  if (timeline.length === 0) {
    return (
      <div className="flex h-72 w-full items-center justify-center text-sm text-muted-foreground">
        No career entries added yet.
      </div>
    );
  }

  return (
    <ChartContainer config={chartConfig} initialDimension={{ width: 600, height: 288 }} className="max-h-72 w-full">
      <AreaChart data={timeline} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="date" tickFormatter={formatMonthTick} tickLine={false} axisLine={false} minTickGap={32} />
        <YAxis tickFormatter={formatCurrencyTick} tickLine={false} axisLine={false} width={56} />
        <ChartTooltip content={<CustomChartTooltip />} />
        <Area
          type="monotone"
          dataKey="monthlySalary"
          stroke="var(--color-monthlySalary)"
          fill="var(--color-monthlySalary)"
          fillOpacity={0.2}
          strokeWidth={2}
        />
      </AreaChart>
    </ChartContainer>
  );
}
