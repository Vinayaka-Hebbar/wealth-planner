"use client";

import * as React from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { formatPercent } from "@/lib/format/currency";
import { useAllocationState } from "@/hooks/useAllocationState";
import { useAllocationStore } from "@/hooks/useAllocationStore";

type AllocationKey = "equity" | "debt" | "gold";

const ROWS: { key: AllocationKey; label: string }[] = [
  { key: "equity", label: "Broad Equity Index Funds" },
  { key: "debt", label: "High-quality Debt / Fixed Income" },
  { key: "gold", label: "Gold" },
];

export function AllocationSliders() {
  return (
    <div className="space-y-5">
      {ROWS.map((row) => (
        <AllocationSliderRow key={row.key} rowKey={row.key} label={row.label} />
      ))}
    </div>
  );
}

function AllocationSliderRow({ rowKey, label }: { rowKey: AllocationKey; label: string }) {
  const store = useAllocationStore();
  const value = useAllocationState(rowKey);

  const handleValueChange = React.useCallback(
    (v: number | readonly number[]) => store.setSlider(rowKey, Array.isArray(v) ? v[0] : v),
    [store, rowKey],
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        <span className="text-sm font-medium tabular-nums">{formatPercent(value, 0)}</span>
      </div>
      <Slider value={[value]} onValueChange={handleValueChange} min={0} max={100} step={1} />
    </div>
  );
}
