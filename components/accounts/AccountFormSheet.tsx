"use client";

import * as React from "react";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCheckedChange } from "@/hooks/useCheckedChange";
import { useNumberInputChange } from "@/hooks/useNumberInputChange";
import { usePortfolioStore } from "@/hooks/usePortfolioStore";
import { useTextInputChange } from "@/hooks/useTextInputChange";
import { ACCOUNT_TYPE_LABELS, DEFAULT_PF_ANNUAL_RATE } from "@/lib/constants";
import type { AccountType, EpfDetails, FinancialAccount } from "@/types/finance";
import { EpfBreakdownFields } from "./EpfBreakdownFields";

const ACCOUNT_TYPES = Object.keys(ACCOUNT_TYPE_LABELS) as AccountType[];

const DEFAULT_EPF: EpfDetails = {
  employeeBalance: 0,
  employerBalance: 0,
  monthlyEmployeeContribution: 0,
  monthlyEmployerContribution: 0,
  monthlyEpsContribution: 0,
  pfAnnualRate: DEFAULT_PF_ANNUAL_RATE,
};

interface AccountFormSheetProps {
  account?: FinancialAccount;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AccountFormSheet({ account, open, onOpenChange }: AccountFormSheetProps) {
  const isEdit = Boolean(account);

  const handleDone = React.useCallback(() => onOpenChange(false), [onOpenChange]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{isEdit ? "Edit account" : "Add account"}</SheetTitle>
          <SheetDescription>
            {isEdit ? "Update this account's details." : "Add a financial account to your portfolio."}
          </SheetDescription>
        </SheetHeader>
        {open && <AccountFormFields key={account?.id ?? "new"} account={account} onDone={handleDone} />}
      </SheetContent>
    </Sheet>
  );
}

interface AccountFormFieldsProps {
  account?: FinancialAccount;
  onDone: () => void;
}

function AccountFormFields({ account, onDone }: AccountFormFieldsProps) {
  const store = usePortfolioStore();
  const isEdit = Boolean(account);

  const [name, setName] = React.useState(account?.name ?? "");
  const [type, setType] = React.useState<AccountType>(account?.type ?? "bank");
  const [institution, setInstitution] = React.useState(account?.institution ?? "");
  const [balance, setBalance] = React.useState(account?.balance ?? 0);
  const [annualReturn, setAnnualReturn] = React.useState(account?.annualReturn ?? 0);
  const [monthlyContribution, setMonthlyContribution] = React.useState(account?.monthlyContribution ?? 0);
  const [liquid, setLiquid] = React.useState(account?.liquid ?? true);
  const [taxable, setTaxable] = React.useState(account?.taxable ?? true);
  const [includeInNetWorth, setIncludeInNetWorth] = React.useState(account?.includeInNetWorth ?? true);
  const [includeInGoalProjection, setIncludeInGoalProjection] = React.useState(
    account?.includeInGoalProjection ?? true,
  );
  const [epf, setEpf] = React.useState<EpfDetails>(account?.epf ?? DEFAULT_EPF);

  const handleNameChange = useTextInputChange(setName);
  const handleInstitutionChange = useTextInputChange(setInstitution);
  const handleBalanceChange = useNumberInputChange(setBalance);
  const handleAnnualReturnChange = useNumberInputChange(setAnnualReturn);
  const handleMonthlyContributionChange = useNumberInputChange(setMonthlyContribution);
  const handleLiquidChange = useCheckedChange(setLiquid);
  const handleTaxableChange = useCheckedChange(setTaxable);
  const handleIncludeInNetWorthChange = useCheckedChange(setIncludeInNetWorth);
  const handleIncludeInGoalProjectionChange = useCheckedChange(setIncludeInGoalProjection);

  const handleTypeChange = React.useCallback((value: AccountType | null) => {
    if (value) setType(value);
  }, []);

  const handleSubmit = React.useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();
      if (name.trim().length === 0) return;

      const now = new Date().toISOString();
      const payload: FinancialAccount = {
        id: account?.id ?? crypto.randomUUID(),
        name: name.trim(),
        type,
        institution: institution.trim() || undefined,
        balance,
        annualReturn: type === "epf" ? undefined : annualReturn,
        monthlyContribution: type === "epf" ? undefined : monthlyContribution,
        liquid,
        taxable,
        includeInNetWorth,
        includeInGoalProjection,
        epf: type === "epf" ? epf : undefined,
        createdAt: account?.createdAt ?? now,
        updatedAt: now,
      };

      if (isEdit) {
        store.updateAccount(payload.id, payload);
      } else {
        store.addAccount(payload);
      }
      onDone();
    },
    [
      account,
      name,
      type,
      institution,
      balance,
      annualReturn,
      monthlyContribution,
      liquid,
      taxable,
      includeInNetWorth,
      includeInGoalProjection,
      epf,
      isEdit,
      store,
      onDone,
    ],
  );

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-4 pb-6">
      <div className="space-y-1">
        <Label htmlFor="account-name">Account name</Label>
        <Input id="account-name" value={name} onChange={handleNameChange} placeholder="e.g. Primary Savings Account" required />
      </div>

      <div className="space-y-1">
        <Label htmlFor="account-type">Account type</Label>
        <Select value={type} onValueChange={handleTypeChange}>
          <SelectTrigger id="account-type" className="w-full">
            <SelectValue>{(value) => ACCOUNT_TYPE_LABELS[value as AccountType]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {ACCOUNT_TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {ACCOUNT_TYPE_LABELS[t]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label htmlFor="account-institution">Institution</Label>
        <Input
          id="account-institution"
          value={institution}
          onChange={handleInstitutionChange}
          placeholder="e.g. HDFC Bank, Zerodha, EPFO, Vanguard"
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="account-balance">Current balance</Label>
        <Input
          id="account-balance"
          type="number"
          value={balance || ""}
          onChange={handleBalanceChange}
          placeholder="e.g. 500000"
        />
      </div>

      {type === "epf" ? (
        <EpfBreakdownFields value={epf} onChange={setEpf} />
      ) : (
        <>
          <div className="space-y-1">
            <Label htmlFor="account-return">Interest / return rate (%)</Label>
            <Input
              id="account-return"
              type="number"
              step="0.1"
              value={annualReturn || ""}
              onChange={handleAnnualReturnChange}
              placeholder="e.g. 7.5"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="account-contribution">Monthly contribution</Label>
            <Input
              id="account-contribution"
              type="number"
              value={monthlyContribution || ""}
              onChange={handleMonthlyContributionChange}
              placeholder="e.g. 10000"
            />
          </div>
        </>
      )}

      <div className="space-y-3">
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={liquid} onCheckedChange={handleLiquidChange} />
          Liquid (easily accessible)
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={taxable} onCheckedChange={handleTaxableChange} />
          Taxable
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={includeInNetWorth} onCheckedChange={handleIncludeInNetWorthChange} />
          Include in net worth
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={includeInGoalProjection} onCheckedChange={handleIncludeInGoalProjectionChange} />
          Include in goal calculation
        </label>
      </div>

      <SheetFooter className="px-0">
        <Button type="submit">{isEdit ? "Save changes" : "Add account"}</Button>
      </SheetFooter>
    </form>
  );
}
