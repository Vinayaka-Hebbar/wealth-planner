"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, Check, Loader2, Sparkles, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useNumberInputChange } from "@/hooks/useNumberInputChange";
import { completeOnboarding } from "@/lib/db/onboarding";
import { formatINR } from "@/lib/format/currency";
import type { OnboardingInput } from "@/types/onboarding";

const INITIAL_FORM: OnboardingInput = {
  age: 30,
  monthlyIncome: 150000,
  savingsCapacity: 100000,
  monthlySip: 100000,
  bankBalance: 1700000,
  epfEmployeeBalance: 146463,
  epfEmployerBalance: 72098,
  epfMonthlyEmployeeContribution: 8500,
  epfMonthlyEmployerContribution: 7250,
  epfMonthlyEpsContribution: 1250,
  targetAmount: 10000000,
  targetDurationMonths: 36,
};

const STEPS = [
  "Income & Savings",
  "Current Balances",
  "PF Contributions",
  "Wealth Goal",
  "Review",
];

export function OnboardingWizard() {
  const [step, setStep] = React.useState(0);
  const [form, setForm] = React.useState<OnboardingInput>(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleNext = React.useCallback(() => {
    setStep((prev) => Math.min(prev + 1, STEPS.length - 1));
  }, []);

  const handlePrev = React.useCallback(() => {
    setStep((prev) => Math.max(prev - 1, 0));
  }, []);

  const handleAgeChange = useNumberInputChange(
    React.useCallback((val: number) => setForm((f) => ({ ...f, age: val })), []),
  );
  const handleIncomeChange = useNumberInputChange(
    React.useCallback((val: number) => setForm((f) => ({ ...f, monthlyIncome: val })), []),
  );
  const handleSavingsChange = useNumberInputChange(
    React.useCallback((val: number) => setForm((f) => ({ ...f, savingsCapacity: val })), []),
  );
  const handleSipChange = useNumberInputChange(
    React.useCallback((val: number) => setForm((f) => ({ ...f, monthlySip: val })), []),
  );
  const handleBankBalanceChange = useNumberInputChange(
    React.useCallback((val: number) => setForm((f) => ({ ...f, bankBalance: val })), []),
  );
  const handleEpfEeBalanceChange = useNumberInputChange(
    React.useCallback((val: number) => setForm((f) => ({ ...f, epfEmployeeBalance: val })), []),
  );
  const handleEpfErBalanceChange = useNumberInputChange(
    React.useCallback((val: number) => setForm((f) => ({ ...f, epfEmployerBalance: val })), []),
  );
  const handleEpfEeMonthlyChange = useNumberInputChange(
    React.useCallback((val: number) => setForm((f) => ({ ...f, epfMonthlyEmployeeContribution: val })), []),
  );
  const handleEpfErMonthlyChange = useNumberInputChange(
    React.useCallback((val: number) => setForm((f) => ({ ...f, epfMonthlyEmployerContribution: val })), []),
  );
  const handleEpfEpsMonthlyChange = useNumberInputChange(
    React.useCallback((val: number) => setForm((f) => ({ ...f, epfMonthlyEpsContribution: val })), []),
  );
  const handleTargetAmountChange = useNumberInputChange(
    React.useCallback((val: number) => setForm((f) => ({ ...f, targetAmount: val })), []),
  );
  const handleTargetDurationChange = useNumberInputChange(
    React.useCallback((val: number) => setForm((f) => ({ ...f, targetDurationMonths: val })), []),
  );

  const handleSubmit = React.useCallback(async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await completeOnboarding(form);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to complete onboarding");
      setIsSubmitting(false);
    }
  }, [form]);

  const progressPct = ((step + 1) / STEPS.length) * 100;

  return (
    <Card className="w-full max-w-xl shadow-lg border-border/60">
      <CardHeader className="space-y-3 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary font-semibold text-sm">
            <TrendingUp className="size-5" />
            <span>Setup Your Portfolio</span>
          </div>
          <span className="text-xs text-muted-foreground font-medium">
            Step {step + 1} of {STEPS.length}: {STEPS[step]}
          </span>
        </div>
        <Progress value={progressPct} className="h-1.5" />
      </CardHeader>

      <CardContent className="space-y-4 min-h-[320px] flex flex-col justify-center">
        {error && (
          <div className="rounded-lg bg-destructive/15 p-3 text-sm text-destructive font-medium">
            {error}
          </div>
        )}

        {step === 0 && (
          <div className="space-y-4 animate-in fade-in-50 duration-200">
            <CardTitle className="text-xl">Personal & Income Overview</CardTitle>
            <CardDescription>Tell us about your current monthly income and savings potential.</CardDescription>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <Label htmlFor="ob-age">Age</Label>
                <Input id="ob-age" type="number" min={18} max={100} value={form.age} onChange={handleAgeChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ob-income">Monthly Income (₹)</Label>
                <Input id="ob-income" type="number" min={0} value={form.monthlyIncome} onChange={handleIncomeChange} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ob-savings">Monthly Savings (₹)</Label>
                <Input id="ob-savings" type="number" min={0} value={form.savingsCapacity} onChange={handleSavingsChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ob-sip">Target Monthly SIP (₹)</Label>
                <Input id="ob-sip" type="number" min={0} value={form.monthlySip} onChange={handleSipChange} />
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4 animate-in fade-in-50 duration-200">
            <CardTitle className="text-xl">Current Account Balances</CardTitle>
            <CardDescription>Enter your existing savings and provident fund balances.</CardDescription>
            <div className="space-y-2 pt-2">
              <Label htmlFor="ob-bank">Primary Bank Account Balance (₹)</Label>
              <Input id="ob-bank" type="number" min={0} value={form.bankBalance} onChange={handleBankBalanceChange} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ob-epf-ee">EPF Employee Balance (₹)</Label>
                <Input id="ob-epf-ee" type="number" min={0} value={form.epfEmployeeBalance} onChange={handleEpfEeBalanceChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ob-epf-er">EPF Employer Balance (₹)</Label>
                <Input id="ob-epf-er" type="number" min={0} value={form.epfEmployerBalance} onChange={handleEpfErBalanceChange} />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 animate-in fade-in-50 duration-200">
            <CardTitle className="text-xl">Monthly PF Contributions</CardTitle>
            <CardDescription>Enter your ongoing monthly EPF and EPS contributions.</CardDescription>
            <div className="space-y-2 pt-2">
              <Label htmlFor="ob-epf-m-ee">Employee Monthly EPF (₹)</Label>
              <Input id="ob-epf-m-ee" type="number" min={0} value={form.epfMonthlyEmployeeContribution} onChange={handleEpfEeMonthlyChange} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ob-epf-m-er">Employer Monthly EPF (₹)</Label>
                <Input id="ob-epf-m-er" type="number" min={0} value={form.epfMonthlyEmployerContribution} onChange={handleEpfErMonthlyChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ob-epf-m-eps">Monthly EPS (₹)</Label>
                <Input id="ob-epf-m-eps" type="number" min={0} value={form.epfMonthlyEpsContribution} onChange={handleEpfEpsMonthlyChange} />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4 animate-in fade-in-50 duration-200">
            <CardTitle className="text-xl">Primary Wealth Goal</CardTitle>
            <CardDescription>Define your primary financial target and investment horizon.</CardDescription>
            <div className="space-y-2 pt-2">
              <Label htmlFor="ob-target">Target Corpus Amount (₹)</Label>
              <Input id="ob-target" type="number" min={0} value={form.targetAmount} onChange={handleTargetAmountChange} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ob-duration">Target Duration (Months)</Label>
              <Input id="ob-duration" type="number" min={1} max={600} value={form.targetDurationMonths} onChange={handleTargetDurationChange} />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4 animate-in fade-in-50 duration-200">
            <CardTitle className="text-xl flex items-center gap-2">
              <Sparkles className="size-5 text-primary" />
              Review & Build Plan
            </CardTitle>
            <CardDescription>Double check your details before generating your personalized projections.</CardDescription>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 rounded-lg border p-4 bg-muted/30 text-sm">
              <div>
                <span className="text-muted-foreground block text-xs">Monthly Income</span>
                <span className="font-semibold">{formatINR(form.monthlyIncome)}</span>
              </div>
              <div>
                <span className="text-muted-foreground block text-xs">Monthly SIP</span>
                <span className="font-semibold">{formatINR(form.monthlySip)}</span>
              </div>
              <div>
                <span className="text-muted-foreground block text-xs">Starting Bank Balance</span>
                <span className="font-semibold">{formatINR(form.bankBalance)}</span>
              </div>
              <div>
                <span className="text-muted-foreground block text-xs">EPF Balance</span>
                <span className="font-semibold">{formatINR(form.epfEmployeeBalance + form.epfEmployerBalance)}</span>
              </div>
              <div>
                <span className="text-muted-foreground block text-xs">Goal Target</span>
                <span className="font-semibold">{formatINR(form.targetAmount)}</span>
              </div>
              <div>
                <span className="text-muted-foreground block text-xs">Time Horizon</span>
                <span className="font-semibold">{Math.round(form.targetDurationMonths / 12)} years ({form.targetDurationMonths} mo)</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex items-center justify-between pt-4 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={handlePrev}
          disabled={step === 0 || isSubmitting}
        >
          <ArrowLeft className="size-4 mr-1.5" />
          Back
        </Button>

        {step < STEPS.length - 1 ? (
          <Button type="button" onClick={handleNext} disabled={isSubmitting}>
            Next
            <ArrowRight className="size-4 ml-1.5" />
          </Button>
        ) : (
          <Button type="button" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="size-4 animate-spin mr-1.5" /> : <Check className="size-4 mr-1.5" />}
            Build My Plan
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
