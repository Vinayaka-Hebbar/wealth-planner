"use client";

import * as React from "react";
import { Download, LayoutGrid, Printer, TableIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toCsv, downloadCsv } from "@/lib/calculations/export";
import { useProjectionState } from "@/hooks/useProjectionState";
import { useProjectionStore } from "@/hooks/useProjectionStore";

export function ProjectionViewToggle() {
  const store = useProjectionStore();
  const viewMode = useProjectionState("viewMode");
  const series = useProjectionState("series");

  const handleShowChart = React.useCallback(() => store.setViewMode("chart"), [store]);
  const handleShowTable = React.useCallback(() => store.setViewMode("table"), [store]);

  const handleExport = React.useCallback(() => {
    const csv = toCsv(
      series.map((row) => ({
        month: row.month,
        date: row.date,
        startingBalance: Math.round(row.startingBalance),
        sipContribution: Math.round(row.sipContribution),
        savingsContribution: Math.round(row.savingsContribution),
        investedContribution: Math.round(row.investedContribution),
        investedReturn: Math.round(row.investedReturn),
        pfContribution: Math.round(row.pfContribution),
        pfInterest: Math.round(row.pfInterest),
        endingBalance: Math.round(row.endingBalance),
        targetCompletionPct: row.targetCompletionPct.toFixed(2),
      })),
    );
    downloadCsv("projection.csv", csv);
  }, [series]);

  const handlePrint = React.useCallback(() => window.print(), []);

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex gap-1.5">
        <Button
          size="sm"
          variant={viewMode === "chart" ? "secondary" : "outline"}
          className="h-7 px-2.5 text-xs"
          onClick={handleShowChart}
        >
          <LayoutGrid className="size-3.5" />
          Chart
        </Button>
        <Button
          size="sm"
          variant={viewMode === "table" ? "secondary" : "outline"}
          className="h-7 px-2.5 text-xs"
          onClick={handleShowTable}
        >
          <TableIcon className="size-3.5" />
          Table
        </Button>
      </div>
      <div className="flex gap-1.5">
        <Button size="sm" variant="outline" className="h-7 px-2.5 text-xs" onClick={handleExport}>
          <Download className="size-3.5" />
          Export CSV
        </Button>
        <Button size="sm" variant="outline" className="h-7 px-2.5 text-xs" onClick={handlePrint}>
          <Printer className="size-3.5" />
          Print / PDF
        </Button>
      </div>
    </div>
  );
}
