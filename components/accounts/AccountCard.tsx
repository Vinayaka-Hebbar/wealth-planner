"use client";

import * as React from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { ACCOUNT_TYPE_LABELS } from "@/lib/constants";
import type { FinancialAccount } from "@/types/finance";

interface AccountCardProps {
  account: FinancialAccount;
  onEdit: (account: FinancialAccount) => void;
  onDelete: (account: FinancialAccount) => void;
}

export function AccountCard({ account, onEdit, onDelete }: AccountCardProps) {
  const handleEditClick = React.useCallback(() => onEdit(account), [onEdit, account]);
  const handleDeleteClick = React.useCallback(() => onDelete(account), [onDelete, account]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-heading text-base font-semibold">{account.name}</p>
            <p className="text-xs text-muted-foreground">
              {ACCOUNT_TYPE_LABELS[account.type]}
              {account.institution ? ` · ${account.institution}` : ""}
            </p>
          </div>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon-sm" onClick={handleEditClick}>
              <Pencil className="size-4" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={handleDeleteClick}>
              <Trash2 className="size-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="font-heading text-2xl font-semibold">
          <CurrencyText value={account.balance} />
        </p>

        {account.type === "epf" && account.epf && (
          <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted/50 p-2.5 text-xs">
            <div>
              <p className="text-muted-foreground">Employee share</p>
              <CurrencyText value={account.epf.employeeBalance} compact className="font-medium" />
            </div>
            <div>
              <p className="text-muted-foreground">Employer share</p>
              <CurrencyText value={account.epf.employerBalance} compact className="font-medium" />
            </div>
            <div>
              <p className="text-muted-foreground">Monthly employee</p>
              <CurrencyText value={account.epf.monthlyEmployeeContribution} compact className="font-medium" />
            </div>
            <div>
              <p className="text-muted-foreground">Monthly employer</p>
              <CurrencyText value={account.epf.monthlyEmployerContribution} compact className="font-medium" />
            </div>
            <div>
              <p className="text-muted-foreground">EPS contribution</p>
              <CurrencyText value={account.epf.monthlyEpsContribution} compact className="font-medium" />
            </div>
            <div>
              <p className="text-muted-foreground">PF rate</p>
              <p className="font-medium">{account.epf.pfAnnualRate}%</p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5">
          {account.liquid && <Badge variant="outline">Liquid</Badge>}
          {!account.taxable && <Badge variant="outline">Tax-free</Badge>}
          {account.includeInNetWorth && <Badge variant="secondary">Net worth</Badge>}
          {account.includeInGoalProjection && <Badge variant="secondary">Goal projection</Badge>}
        </div>
      </CardContent>
    </Card>
  );
}
