"use client";

import * as React from "react";
import { Edit2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { useLiabilityState } from "@/hooks/useLiabilityState";
import { useLiabilityStore } from "@/hooks/useLiabilityStore";
import { LIABILITY_TYPE_LABELS } from "@/lib/constants";
import type { LoanLiability } from "@/types/finance";
import { LiabilityFormSheet } from "./LiabilityFormSheet";

interface LiabilityItemProps {
  item: LoanLiability;
  onEdit: (item: LoanLiability) => void;
  onDelete: (id: string) => void;
}

function LiabilityItem({ item, onEdit, onDelete }: LiabilityItemProps) {
  const handleEdit = React.useCallback(() => onEdit(item), [item, onEdit]);
  const handleDelete = React.useCallback(() => onDelete(item.id), [item.id, onDelete]);

  return (
    <li className="flex items-center justify-between py-3">
      <div className="space-y-0.5">
        <p className="font-medium text-sm">{item.name}</p>
        <p className="text-xs text-muted-foreground">
          {LIABILITY_TYPE_LABELS[item.type] ?? item.type}
          {item.institution ? ` · ${item.institution}` : ""}
          {item.interestRate ? ` (${item.interestRate}%)` : ""}
        </p>
        <p className="text-xs text-muted-foreground">
          Tenure: {item.startDate} to {item.endDate}
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-semibold">
            <CurrencyText value={item.monthlyEmi} /> / mo
          </p>
          {item.outstandingPrincipal > 0 && (
            <p className="text-xs text-muted-foreground">
              Principal: <CurrencyText value={item.outstandingPrincipal} />
            </p>
          )}
        </div>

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

export function LiabilityList() {
  const store = useLiabilityStore();
  const liabilities = useLiabilityState("liabilities");
  const totalMonthlyEmi = useLiabilityState("totalMonthlyEmi");
  const totalOutstandingDebt = useLiabilityState("totalOutstandingDebt");

  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [editingLiability, setEditingLiability] = React.useState<LoanLiability | undefined>(undefined);

  const handleAddClick = React.useCallback(() => {
    setEditingLiability(undefined);
    setSheetOpen(true);
  }, []);

  const handleEditClick = React.useCallback((item: LoanLiability) => {
    setEditingLiability(item);
    setSheetOpen(true);
  }, []);

  const handleDeleteClick = React.useCallback(
    (id: string) => {
      store.removeLiability(id);
    },
    [store],
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold">Loan Liabilities & EMIs</h1>
          <p className="text-sm text-muted-foreground">
            Track active & planned loan EMIs and factor debt burden into your wealth projection.
          </p>
        </div>
        <Button onClick={handleAddClick}>
          <Plus className="size-4 mr-1.5" />
          Add Loan / EMI
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Monthly EMI Outflow</CardDescription>
            <CardTitle className="font-heading text-2xl font-semibold">
              <CurrencyText value={totalMonthlyEmi} />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Deducted from your monthly cash surplus available for goal SIPs.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Outstanding Loan Debt</CardDescription>
            <CardTitle className="font-heading text-2xl font-semibold">
              <CurrencyText value={totalOutstandingDebt} />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Total principal debt across all active loans.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium">Your Loans & EMIs</CardTitle>
        </CardHeader>
        <CardContent>
          {liabilities.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
              No loans or EMIs added yet.
            </div>
          ) : (
            <ul className="divide-y">
              {liabilities.map((item) => (
                <LiabilityItem
                  key={item.id}
                  item={item}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteClick}
                />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <LiabilityFormSheet
        liability={editingLiability}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </div>
  );
}
