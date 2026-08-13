"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { monthlyAmountForSource, projectedMonthlyAmountAtYear } from "@/lib/calculations/income";
import { monthLabel, yearLabel } from "@/lib/format/date";
import type { IncomeSource } from "@/types/finance";

type Period = "monthly" | "yearly";

const PROJECTION_YEARS = 10;
const ALL_SOURCES = "all";
const UNKNOWN_SOURCE = "unknown";

interface IncomeAnalyticsTableProps {
  sources: IncomeSource[];
  netWorth: number;
  unattributedAmount?: number;
}

export function IncomeAnalyticsTable({ sources, netWorth, unattributedAmount = 0 }: IncomeAnalyticsTableProps) {
  const [period, setPeriod] = React.useState<Period>("monthly");
  const [sourceFilter, setSourceFilter] = React.useState<string>(ALL_SOURCES);
  const [startDate] = React.useState(() => new Date().toISOString());

  const handleMonthlyClick = React.useCallback(() => setPeriod("monthly"), []);
  const handleYearlyClick = React.useCallback(() => setPeriod("yearly"), []);
  const handleSourceFilterChange = React.useCallback((value: string | null) => {
    if (value) setSourceFilter(value);
  }, []);

  const hasUnknown = unattributedAmount > 0;

  if (sources.length === 0 && !hasUnknown) {
    return (
      <div className="flex h-24 items-center justify-center text-sm text-muted-foreground">
        No income sources added yet.
      </div>
    );
  }

  const visibleSources =
    sourceFilter === ALL_SOURCES
      ? sources
      : sourceFilter === UNKNOWN_SOURCE
        ? []
        : sources.filter((s) => s.id === sourceFilter);
  const showUnknown = hasUnknown && (sourceFilter === ALL_SOURCES || sourceFilter === UNKNOWN_SOURCE);

  const rowCount = period === "monthly" ? 12 : PROJECTION_YEARS;
  const rows = Array.from({ length: rowCount }, (_, i) => {
    const index = i + 1;
    const year = period === "monthly" ? 1 : index;
    const bySource = visibleSources.map((source) =>
      period === "monthly"
        ? monthlyAmountForSource(source, netWorth)
        : projectedMonthlyAmountAtYear(source, netWorth, year) * 12,
    );
    const unknownValue = showUnknown ? unattributedAmount * (period === "monthly" ? 1 : 12) : 0;
    const total = bySource.reduce((sum, v) => sum + v, 0) + unknownValue;
    const label = period === "monthly" ? monthLabel(startDate, i) : yearLabel(startDate, index);
    return { label, bySource, unknownValue, total };
  });

  const columnTotals = {
    bySource: visibleSources.map((_, colIdx) =>
      rows.reduce((sum, row) => sum + (row.bySource[colIdx] ?? 0), 0),
    ),
    unknownTotal: rows.reduce((sum, row) => sum + row.unknownValue, 0),
    grandTotal: rows.reduce((sum, row) => sum + row.total, 0),
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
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
        <Select value={sourceFilter} onValueChange={handleSourceFilterChange}>
          <SelectTrigger className="h-7 w-44 text-xs">
            <SelectValue>
              {(value) =>
                value === ALL_SOURCES
                  ? "All sources"
                  : value === UNKNOWN_SOURCE
                    ? "Unknown source"
                    : sources.find((source) => source.id === value)?.name}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_SOURCES}>All sources</SelectItem>
            {sources.map((source) => (
              <SelectItem key={source.id} value={source.id}>
                {source.name}
              </SelectItem>
            ))}
            {hasUnknown && <SelectItem value={UNKNOWN_SOURCE}>Unknown source</SelectItem>}
          </SelectContent>
        </Select>
      </div>
      <p className="text-xs text-muted-foreground">
        {period === "monthly"
          ? "Current monthly income by source, projected across the next 12 months."
          : "Projected annual income by source, applying each source's own annual growth rate over 10 years."}
      </p>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{period === "monthly" ? "Month" : "Year"}</TableHead>
            {visibleSources.map((source) => (
              <TableHead key={source.id} className="text-right">
                {source.name}
              </TableHead>
            ))}
            {showUnknown && <TableHead className="text-right">Unknown source</TableHead>}
            <TableHead className="text-right font-semibold">Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.label}>
              <TableCell>{row.label}</TableCell>
              {row.bySource.map((value, index) => (
                <TableCell key={visibleSources[index].id} className="text-right">
                  <CurrencyText value={value} compact />
                </TableCell>
              ))}
              {showUnknown && (
                <TableCell className="text-right text-muted-foreground">
                  <CurrencyText value={row.unknownValue} compact />
                </TableCell>
              )}
              <TableCell className="text-right font-semibold">
                <CurrencyText value={row.total} compact />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow className="font-semibold bg-muted/40">
            <TableCell className="font-bold">
              {period === "monthly" ? "Total (12 Months)" : "Total (10 Years)"}
            </TableCell>
            {columnTotals.bySource.map((value, index) => (
              <TableCell key={visibleSources[index].id} className="text-right font-bold">
                <CurrencyText value={value} compact />
              </TableCell>
            ))}
            {showUnknown && (
              <TableCell className="text-right font-bold text-muted-foreground">
                <CurrencyText value={columnTotals.unknownTotal} compact />
              </TableCell>
            )}
            <TableCell className="text-right font-bold text-primary">
              <CurrencyText value={columnTotals.grandTotal} compact />
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}
