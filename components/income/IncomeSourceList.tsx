"use client";

import * as React from "react";
import { Edit2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { useIncomeState } from "@/hooks/useIncomeState";
import { useIncomeStore } from "@/hooks/useIncomeStore";
import { usePortfolioState } from "@/hooks/usePortfolioState";
import { useSimulationState } from "@/hooks/useSimulationState";
import { monthlyAmountForSource, totalMonthlyIncome } from "@/lib/calculations/income";
import { INCOME_CATEGORY_LABELS, INCOME_PAY_TYPE_LABELS } from "@/lib/constants";
import type { IncomeCategory, IncomeSource } from "@/types/finance";
import { IncomeAnalyticsTable } from "./IncomeAnalyticsTable";
import { IncomeBreakdownChart } from "./IncomeBreakdownChart";
import { IncomeSourceFormSheet } from "./IncomeSourceFormSheet";

interface IncomeSourceItemProps {
  source: IncomeSource;
  netWorth: number;
  onEdit: (source: IncomeSource) => void;
  onDelete: (id: string) => void;
}

function IncomeSourceItem({ source, netWorth, onEdit, onDelete }: IncomeSourceItemProps) {
  const handleEdit = React.useCallback(() => onEdit(source), [source, onEdit]);
  const handleDelete = React.useCallback(() => onDelete(source.id), [source.id, onDelete]);

  return (
    <li className="flex items-center justify-between py-3">
      <div className="space-y-0.5">
        <p className="text-sm font-medium">{source.name}</p>
        <p className="text-xs text-muted-foreground">
          {INCOME_CATEGORY_LABELS[source.category] ?? source.category} ·{" "}
          {INCOME_PAY_TYPE_LABELS[source.payType] ?? source.payType}
        </p>
      </div>
      <div className="flex items-center gap-4">
        <p className="text-sm font-semibold">
          <CurrencyText value={monthlyAmountForSource(source, netWorth)} compact /> / mo
        </p>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" onClick={handleEdit}>
            <Edit2 className="size-3.5" />
            <span className="sr-only">Edit</span>
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={handleDelete}>
            <Trash2 className="size-3.5 text-destructive" />
            <span className="sr-only">Delete</span>
          </Button>
        </div>
      </div>
    </li>
  );
}

export function IncomeSourceList() {
  const store = useIncomeStore();
  const incomeSources = useIncomeState("incomeSources");
  const netWorth = usePortfolioState("netWorth");
  const settingsMonthlyIncome = useSimulationState("monthlyIncome");

  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [editingSource, setEditingSource] = React.useState<IncomeSource | undefined>(undefined);
  const [unknownPrefill, setUnknownPrefill] = React.useState<
    Pick<IncomeSource, "name" | "category" | "payType" | "fixedMonthlyAmount"> | undefined
  >(undefined);

  const handleAddClick = React.useCallback(() => {
    setEditingSource(undefined);
    setUnknownPrefill(undefined);
    setSheetOpen(true);
  }, []);

  const handleEditClick = React.useCallback((source: IncomeSource) => {
    setEditingSource(source);
    setUnknownPrefill(undefined);
    setSheetOpen(true);
  }, []);

  const handleDeleteClick = React.useCallback(
    (id: string) => {
      store.removeIncomeSource(id);
    },
    [store],
  );

  const trackedTotal = totalMonthlyIncome(incomeSources, netWorth);
  const unknownAmount = Math.max(0, settingsMonthlyIncome - trackedTotal);
  const total = trackedTotal + unknownAmount;

  const handleEditUnknownClick = React.useCallback(() => {
    setEditingSource(undefined);
    setUnknownPrefill({
      name: "Unknown source",
      category: "salary" as IncomeCategory,
      payType: "fixed",
      fixedMonthlyAmount: unknownAmount,
    });
    setSheetOpen(true);
  }, [unknownAmount]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold">Income Sources</h1>
          <p className="text-sm text-muted-foreground">
            Track salary, freelance, and passive income and see where it comes from.
          </p>
        </div>
        <Button onClick={handleAddClick}>
          <Plus className="size-4 mr-1.5" />
          Add Income Source
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardDescription>Total Monthly Income</CardDescription>
          <CardTitle className="font-heading text-2xl font-semibold">
            <CurrencyText value={total} />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-muted-foreground">
            Sum across all sources. Drives your Overview monthly income, savings rate, and goal projections.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium">Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <IncomeBreakdownChart sources={incomeSources} netWorth={netWorth} unattributedAmount={unknownAmount} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium">Analytics</CardTitle>
        </CardHeader>
        <CardContent>
          <IncomeAnalyticsTable sources={incomeSources} netWorth={netWorth} unattributedAmount={unknownAmount} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium">Your Income Sources</CardTitle>
        </CardHeader>
        <CardContent>
          {incomeSources.length === 0 && unknownAmount === 0 ? (
            <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
              No income sources added yet.
            </div>
          ) : (
            <ul className="divide-y">
              {incomeSources.map((source) => (
                <IncomeSourceItem
                  key={source.id}
                  source={source}
                  netWorth={netWorth}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteClick}
                />
              ))}
              {unknownAmount > 0 && (
                <li className="flex items-center justify-between py-3">
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium">Unknown source</p>
                    <p className="text-xs text-muted-foreground">
                      From your Settings monthly income · not yet broken down here
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="text-sm font-semibold">
                      <CurrencyText value={unknownAmount} compact /> / mo
                    </p>
                    <Button variant="ghost" size="icon-sm" onClick={handleEditUnknownClick}>
                      <Edit2 className="size-3.5" />
                      <span className="sr-only">Edit</span>
                    </Button>
                  </div>
                </li>
              )}
            </ul>
          )}
        </CardContent>
      </Card>

      <IncomeSourceFormSheet
        source={editingSource}
        prefill={unknownPrefill}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </div>
  );
}
