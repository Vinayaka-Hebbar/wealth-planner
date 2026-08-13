"use client";

import { CurrencyText } from "@/components/shared/CurrencyText";
import { usePortfolioState } from "@/hooks/usePortfolioState";
import { ACCOUNT_TYPE_LABELS } from "@/lib/constants";

export function AccountBalancesList() {
  const accounts = usePortfolioState("accounts");

  if (accounts.length === 0) {
    return <p className="text-sm text-muted-foreground">No accounts added yet.</p>;
  }

  return (
    <ul className="divide-y">
      {accounts.map((account) => (
        <li key={account.id} className="flex items-center justify-between py-2.5 text-sm">
          <div>
            <p className="font-medium">{account.name}</p>
            <p className="text-xs text-muted-foreground">
              {ACCOUNT_TYPE_LABELS[account.type] ?? account.type}
              {account.institution ? ` · ${account.institution}` : ""}
            </p>
          </div>
          <CurrencyText value={account.balance} className="font-medium" />
        </li>
      ))}
    </ul>
  );
}
