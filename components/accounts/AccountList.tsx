"use client";

import * as React from "react";
import { Plus, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/EmptyState";
import { usePortfolioState } from "@/hooks/usePortfolioState";
import type { FinancialAccount } from "@/types/finance";
import { AccountCard } from "./AccountCard";
import { AccountFormSheet } from "./AccountFormSheet";
import { DeleteAccountDialog } from "./DeleteAccountDialog";

export function AccountList() {
  const accounts = usePortfolioState("accounts");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editingAccount, setEditingAccount] = React.useState<FinancialAccount | undefined>(undefined);
  const [deleteTarget, setDeleteTarget] = React.useState<FinancialAccount | null>(null);

  const handleAddClick = React.useCallback(() => {
    setEditingAccount(undefined);
    setFormOpen(true);
  }, []);

  const handleEditAccount = React.useCallback((account: FinancialAccount) => {
    setEditingAccount(account);
    setFormOpen(true);
  }, []);

  const handleDeleteAccount = React.useCallback((account: FinancialAccount) => setDeleteTarget(account), []);

  const handleDeleteDialogOpenChange = React.useCallback((open: boolean) => {
    if (!open) setDeleteTarget(null);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{accounts.length} account(s)</p>
        <Button size="sm" onClick={handleAddClick}>
          <Plus className="size-4" />
          Add account
        </Button>
      </div>

      {accounts.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No accounts yet"
          description="Add a bank account, EPF, or investment to start tracking your net worth."
          action={
            <Button size="sm" onClick={handleAddClick}>
              Add account
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((account) => (
            <AccountCard key={account.id} account={account} onEdit={handleEditAccount} onDelete={handleDeleteAccount} />
          ))}
        </div>
      )}

      <AccountFormSheet account={editingAccount} open={formOpen} onOpenChange={setFormOpen} />
      <DeleteAccountDialog
        account={deleteTarget}
        open={deleteTarget !== null}
        onOpenChange={handleDeleteDialogOpenChange}
      />
    </div>
  );
}
