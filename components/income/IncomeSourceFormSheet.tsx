"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useIncomeStore } from "@/hooks/useIncomeStore";
import { useNumberInputChange } from "@/hooks/useNumberInputChange";
import { usePortfolioState } from "@/hooks/usePortfolioState";
import { useTextInputChange } from "@/hooks/useTextInputChange";
import { monthlyWithdrawal } from "@/lib/calculations/passive-income";
import {
  INCOME_CATEGORY_LABELS,
  INCOME_PAY_TYPES_BY_CATEGORY,
  INCOME_PAY_TYPE_LABELS,
} from "@/lib/constants";
import { CurrencyText } from "@/components/shared/CurrencyText";
import type { IncomeCategory, IncomePayType, IncomeSource } from "@/types/finance";

const INCOME_CATEGORIES = Object.keys(INCOME_CATEGORY_LABELS) as IncomeCategory[];

type IncomeSourcePrefill = Pick<IncomeSource, "name" | "category" | "payType" | "fixedMonthlyAmount">;

interface IncomeSourceFormSheetProps {
  source?: IncomeSource;
  prefill?: IncomeSourcePrefill;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function IncomeSourceFormSheet({ source, prefill, open, onOpenChange }: IncomeSourceFormSheetProps) {
  const isEdit = Boolean(source);
  const handleDone = React.useCallback(() => onOpenChange(false), [onOpenChange]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{isEdit ? "Edit income source" : "Add income source"}</SheetTitle>
          <SheetDescription>
            {isEdit ? "Update this income source's details." : "Add a salary, freelance, or passive income source."}
          </SheetDescription>
        </SheetHeader>
        {open && (
          <IncomeSourceFormFields key={source?.id ?? "new"} source={source} prefill={prefill} onDone={handleDone} />
        )}
      </SheetContent>
    </Sheet>
  );
}

interface IncomeSourceFormFieldsProps {
  source?: IncomeSource;
  prefill?: IncomeSourcePrefill;
  onDone: () => void;
}

function IncomeSourceFormFields({ source, prefill, onDone }: IncomeSourceFormFieldsProps) {
  const store = useIncomeStore();
  const netWorth = usePortfolioState("netWorth");
  const isEdit = Boolean(source);

  const [name, setName] = React.useState(source?.name ?? prefill?.name ?? "");
  const [category, setCategory] = React.useState<IncomeCategory>(source?.category ?? prefill?.category ?? "salary");
  const [payType, setPayType] = React.useState<IncomePayType>(source?.payType ?? prefill?.payType ?? "fixed");
  const [fixedMonthlyAmount, setFixedMonthlyAmount] = React.useState(
    source?.fixedMonthlyAmount ?? prefill?.fixedMonthlyAmount ?? 0,
  );
  const [hourlyRate, setHourlyRate] = React.useState(source?.hourlyRate ?? 0);
  const [hoursPerMonth, setHoursPerMonth] = React.useState(source?.hoursPerMonth ?? 0);
  const [annualGrowthRate, setAnnualGrowthRate] = React.useState(source?.annualGrowthRate ?? 0);
  const [portfolioWithdrawalRatePct, setPortfolioWithdrawalRatePct] = React.useState(
    source?.portfolioWithdrawalRatePct ?? 4,
  );

  const handleNameChange = useTextInputChange(setName);
  const handleFixedAmountChange = useNumberInputChange(setFixedMonthlyAmount);
  const handleHourlyRateChange = useNumberInputChange(setHourlyRate);
  const handleHoursPerMonthChange = useNumberInputChange(setHoursPerMonth);
  const handleGrowthRateChange = useNumberInputChange(setAnnualGrowthRate);
  const handleWithdrawalRateChange = useNumberInputChange(setPortfolioWithdrawalRatePct);

  const validPayTypes = (INCOME_PAY_TYPES_BY_CATEGORY[category] ?? []) as IncomePayType[];

  const handleCategoryChange = React.useCallback((value: IncomeCategory | null) => {
    if (!value) return;
    setCategory(value);
    const nextValidPayTypes = (INCOME_PAY_TYPES_BY_CATEGORY[value] ?? []) as IncomePayType[];
    setPayType((current) => (nextValidPayTypes.includes(current) ? current : nextValidPayTypes[0]));
  }, []);

  const handlePayTypeChange = React.useCallback((value: IncomePayType | null) => {
    if (value) setPayType(value);
  }, []);

  const portfolioPreview = monthlyWithdrawal(netWorth, portfolioWithdrawalRatePct);

  const handleSubmit = React.useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();
      if (name.trim().length === 0) return;

      const now = new Date().toISOString();
      const payload: IncomeSource = {
        id: source?.id ?? crypto.randomUUID(),
        name: name.trim(),
        category,
        payType,
        fixedMonthlyAmount: payType === "fixed" ? fixedMonthlyAmount : undefined,
        hourlyRate: payType === "hourly" ? hourlyRate : undefined,
        hoursPerMonth: payType === "hourly" ? hoursPerMonth : undefined,
        annualGrowthRate: payType === "portfolio-linked" ? 0 : annualGrowthRate,
        portfolioWithdrawalRatePct: payType === "portfolio-linked" ? portfolioWithdrawalRatePct : undefined,
        createdAt: source?.createdAt ?? now,
        updatedAt: now,
      };

      if (isEdit) {
        store.updateIncomeSource(payload.id, payload);
      } else {
        store.addIncomeSource(payload);
      }
      onDone();
    },
    [
      source,
      name,
      category,
      payType,
      fixedMonthlyAmount,
      hourlyRate,
      hoursPerMonth,
      annualGrowthRate,
      portfolioWithdrawalRatePct,
      isEdit,
      store,
      onDone,
    ],
  );

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-4 pb-6">
      <div className="space-y-1">
        <Label htmlFor="income-name">Source name *</Label>
        <Input id="income-name" value={name} onChange={handleNameChange} placeholder="e.g. Primary Job" required />
      </div>

      <div className="space-y-1">
        <Label htmlFor="income-category">Category</Label>
        <Select value={category} onValueChange={handleCategoryChange}>
          <SelectTrigger id="income-category" className="w-full">
            <SelectValue>{(value) => INCOME_CATEGORY_LABELS[value as IncomeCategory]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {INCOME_CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {INCOME_CATEGORY_LABELS[c]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label htmlFor="income-pay-type">Pay type</Label>
        <Select value={payType} onValueChange={handlePayTypeChange}>
          <SelectTrigger id="income-pay-type" className="w-full">
            <SelectValue>{(value) => INCOME_PAY_TYPE_LABELS[value as IncomePayType]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {validPayTypes.map((pt) => (
              <SelectItem key={pt} value={pt}>
                {INCOME_PAY_TYPE_LABELS[pt]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {payType === "fixed" && (
        <div className="space-y-1">
          <Label htmlFor="income-fixed-amount">Monthly amount (₹)</Label>
          <Input
            id="income-fixed-amount"
            type="number"
            value={fixedMonthlyAmount || ""}
            onChange={handleFixedAmountChange}
            placeholder="e.g. 50000"
          />
        </div>
      )}

      {payType === "hourly" && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label htmlFor="income-hourly-rate">Hourly rate (₹)</Label>
            <Input
              id="income-hourly-rate"
              type="number"
              value={hourlyRate || ""}
              onChange={handleHourlyRateChange}
              placeholder="e.g. 500"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="income-hours-per-month">Hours / month</Label>
            <Input
              id="income-hours-per-month"
              type="number"
              value={hoursPerMonth || ""}
              onChange={handleHoursPerMonthChange}
              placeholder="e.g. 80"
            />
          </div>
        </div>
      )}

      {payType === "portfolio-linked" && (
        <div className="space-y-1">
          <Label htmlFor="income-withdrawal-rate">Annual withdrawal rate (%)</Label>
          <Input
            id="income-withdrawal-rate"
            type="number"
            step="0.5"
            value={portfolioWithdrawalRatePct || ""}
            onChange={handleWithdrawalRateChange}
          />
          <p className="text-xs text-muted-foreground">
            Auto-calculated from current net worth (<CurrencyText value={netWorth} compact />): estimated{" "}
            <CurrencyText value={portfolioPreview} compact className="font-medium text-foreground" /> / month.
          </p>
        </div>
      )}

      {payType !== "portfolio-linked" && (
        <div className="space-y-1">
          <Label htmlFor="income-growth-rate">Annual growth rate (%)</Label>
          <Input
            id="income-growth-rate"
            type="number"
            step="0.5"
            value={annualGrowthRate || ""}
            onChange={handleGrowthRateChange}
            placeholder="e.g. 8"
          />
        </div>
      )}

      <SheetFooter className="px-0 pt-2">
        <Button type="submit">{isEdit ? "Save changes" : "Add income source"}</Button>
      </SheetFooter>
    </form>
  );
}
