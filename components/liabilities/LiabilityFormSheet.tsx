"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useNumberInputChange } from "@/hooks/useNumberInputChange";
import { useLiabilityStore } from "@/hooks/useLiabilityStore";
import { useTextInputChange } from "@/hooks/useTextInputChange";
import { LIABILITY_TYPE_LABELS } from "@/lib/constants";
import type { LiabilityType, LoanLiability } from "@/types/finance";

const LIABILITY_TYPES = Object.keys(LIABILITY_TYPE_LABELS) as LiabilityType[];

interface LiabilityFormSheetProps {
  liability?: LoanLiability;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LiabilityFormSheet({ liability, open, onOpenChange }: LiabilityFormSheetProps) {
  const isEdit = Boolean(liability);
  const handleDone = React.useCallback(() => onOpenChange(false), [onOpenChange]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{isEdit ? "Edit loan / EMI" : "Add loan / EMI"}</SheetTitle>
          <SheetDescription>
            {isEdit ? "Update this loan's EMI details." : "Add an ongoing or planned loan EMI to your planner."}
          </SheetDescription>
        </SheetHeader>
        {open && <LiabilityFormFields key={liability?.id ?? "new"} liability={liability} onDone={handleDone} />}
      </SheetContent>
    </Sheet>
  );
}

interface LiabilityFormFieldsProps {
  liability?: LoanLiability;
  onDone: () => void;
}

function LiabilityFormFields({ liability, onDone }: LiabilityFormFieldsProps) {
  const store = useLiabilityStore();
  const isEdit = Boolean(liability);

  const defaultStartDate = liability?.startDate ?? new Date().toISOString().slice(0, 10);
  const defaultEndDate =
    liability?.endDate ??
    new Date(new Date().setFullYear(new Date().getFullYear() + 3)).toISOString().slice(0, 10);

  const [name, setName] = React.useState(liability?.name ?? "");
  const [type, setType] = React.useState<LiabilityType>(liability?.type ?? "home_loan");
  const [institution, setInstitution] = React.useState(liability?.institution ?? "");
  const [monthlyEmi, setMonthlyEmi] = React.useState(liability?.monthlyEmi ?? 0);
  const [outstandingPrincipal, setOutstandingPrincipal] = React.useState(liability?.outstandingPrincipal ?? 0);
  const [interestRate, setInterestRate] = React.useState(liability?.interestRate ?? 0);
  const [startDate, setStartDate] = React.useState(defaultStartDate);
  const [endDate, setEndDate] = React.useState(defaultEndDate);

  const handleNameChange = useTextInputChange(setName);
  const handleInstitutionChange = useTextInputChange(setInstitution);
  const handleMonthlyEmiChange = useNumberInputChange(setMonthlyEmi);
  const handleOutstandingPrincipalChange = useNumberInputChange(setOutstandingPrincipal);
  const handleInterestRateChange = useNumberInputChange(setInterestRate);
  const handleStartDateChange = useTextInputChange(setStartDate);
  const handleEndDateChange = useTextInputChange(setEndDate);

  const handleTypeChange = React.useCallback((value: LiabilityType | null) => {
    if (value) setType(value);
  }, []);

  const handleSubmit = React.useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();
      if (name.trim().length === 0) return;

      const now = new Date().toISOString();
      const payload: LoanLiability = {
        id: liability?.id ?? crypto.randomUUID(),
        name: name.trim(),
        type,
        institution: institution.trim() || undefined,
        monthlyEmi,
        outstandingPrincipal,
        interestRate: interestRate || undefined,
        startDate: startDate || new Date().toISOString().slice(0, 10),
        endDate: endDate || new Date().toISOString().slice(0, 10),
        createdAt: liability?.createdAt ?? now,
        updatedAt: now,
      };

      if (isEdit) {
        store.updateLiability(payload.id, payload);
      } else {
        store.addLiability(payload);
      }
      onDone();
    },
    [
      liability,
      name,
      type,
      institution,
      monthlyEmi,
      outstandingPrincipal,
      interestRate,
      startDate,
      endDate,
      isEdit,
      store,
      onDone,
    ],
  );

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-4 pb-6">
      <div className="space-y-1">
        <Label htmlFor="loan-name">Loan / EMI name *</Label>
        <Input
          id="loan-name"
          value={name}
          onChange={handleNameChange}
          placeholder="e.g. HDFC Home Loan"
          required
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="loan-type">Loan type</Label>
        <Select value={type} onValueChange={handleTypeChange}>
          <SelectTrigger id="loan-type" className="w-full">
            <SelectValue>{(value) => LIABILITY_TYPE_LABELS[value as LiabilityType]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {LIABILITY_TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {LIABILITY_TYPE_LABELS[t]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label htmlFor="loan-institution">Lender / Institution</Label>
        <Input
          id="loan-institution"
          value={institution}
          onChange={handleInstitutionChange}
          placeholder="e.g. HDFC Bank, SBI, ICICI"
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="loan-emi">Monthly EMI (₹) *</Label>
        <Input
          id="loan-emi"
          type="number"
          value={monthlyEmi || ""}
          onChange={handleMonthlyEmiChange}
          placeholder="e.g. 25000"
          required
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="loan-principal">Outstanding Principal Balance (₹)</Label>
        <Input
          id="loan-principal"
          type="number"
          value={outstandingPrincipal || ""}
          onChange={handleOutstandingPrincipalChange}
          placeholder="e.g. 3000000"
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="loan-rate">Interest Rate (%)</Label>
        <Input
          id="loan-rate"
          type="number"
          step="0.1"
          value={interestRate || ""}
          onChange={handleInterestRateChange}
          placeholder="e.g. 8.5"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label htmlFor="loan-start">Start Date</Label>
          <Input
            id="loan-start"
            type="date"
            value={startDate}
            onChange={handleStartDateChange}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="loan-end">End Date / Tenure End</Label>
          <Input
            id="loan-end"
            type="date"
            value={endDate}
            onChange={handleEndDateChange}
          />
        </div>
      </div>

      <SheetFooter className="px-0 pt-2">
        <Button type="submit">{isEdit ? "Save changes" : "Add EMI"}</Button>
      </SheetFooter>
    </form>
  );
}
