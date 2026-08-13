"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePortfolioStore } from "@/hooks/usePortfolioStore";
import type { FinancialAccount } from "@/types/finance";

interface DeleteAccountDialogProps {
  account: FinancialAccount | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteAccountDialog({ account, open, onOpenChange }: DeleteAccountDialogProps) {
  const store = usePortfolioStore();

  const handleCancel = React.useCallback(() => onOpenChange(false), [onOpenChange]);

  const handleRemove = React.useCallback(() => {
    if (account) store.removeAccount(account.id);
    onOpenChange(false);
  }, [account, store, onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Remove account</DialogTitle>
          <DialogDescription>
            {account ? `This will remove "${account.name}" from your portfolio.` : ""} This cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleRemove}>
            Remove
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
