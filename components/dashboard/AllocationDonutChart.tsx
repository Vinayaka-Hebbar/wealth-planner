"use client";

import * as React from "react";
import { Cell, Pie, PieChart } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { useIsMounted } from "@/hooks/useIsMounted";
import { formatINR } from "@/lib/format/currency";

export const ALLOCATION_CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

export interface AllocationDatum {
  name: string;
  value: number;
}

function formatTooltipValue(value: unknown) {
  return formatINR(Number(value ?? 0));
}

export function AllocationDonutChart({ data }: { data: AllocationDatum[] }) {
  const isMounted = useIsMounted();
  const filtered = data.filter((d) => d.value > 0);

  const config: ChartConfig = React.useMemo(() => {
    const cfg: ChartConfig = {};
    filtered.forEach((d, i) => {
      cfg[d.name] = { label: d.name, color: ALLOCATION_CHART_COLORS[i % ALLOCATION_CHART_COLORS.length] };
    });
    return cfg;
  }, [filtered]);

  const tooltipContent = React.useMemo(
    () => <ChartTooltipContent formatter={formatTooltipValue} />,
    [],
  );

  if (!isMounted || filtered.length === 0) {
    return (
      <div className="flex aspect-square h-56 w-full max-h-56 items-center justify-center text-sm text-muted-foreground">
        {data.length === 0 ? "No accounts added yet" : "Zero balance in accounts"}
      </div>
    );
  }

  return (
    <ChartContainer config={config} initialDimension={{ width: 224, height: 224 }} className="mx-auto aspect-square h-56 w-full max-h-56">
      <PieChart>
        <ChartTooltip content={tooltipContent} />
        <Pie data={filtered} dataKey="value" nameKey="name" innerRadius={55} outerRadius={80} strokeWidth={2}>
          {filtered.map((entry, index) => (
            <Cell key={entry.name} fill={ALLOCATION_CHART_COLORS[index % ALLOCATION_CHART_COLORS.length]} />
          ))}
        </Pie>
      </PieChart>
    </ChartContainer>
  );
}
