"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, ArrowRight, Check, Loader2, Sparkles, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { completeOnboarding } from "@/lib/db/onboarding";
import { formatINR } from "@/lib/format/currency";

export const onboardingSchema = z
  .object({
    age: z.coerce.number().min(0, "Age cannot be negative").max(120, "Age must be at most 120"),
    monthlyIncome: z.coerce.number().min(1, "Monthly income must be greater than 0"),
    savingsCapacity: z.coerce.number().min(0, "Monthly savings capacity cannot be negative"),
    monthlySip: z.coerce.number().min(0, "Monthly SIP cannot be negative"),
    bankBalance: z.coerce.number().min(0, "Bank balance cannot be negative"),
    epfEmployeeBalance: z.coerce.number().min(0, "EPF balance cannot be negative"),
    epfEmployerBalance: z.coerce.number().min(0, "EPF balance cannot be negative"),
    epfMonthlyEmployeeContribution: z.coerce.number().min(0, "Contribution cannot be negative"),
    epfMonthlyEmployerContribution: z.coerce.number().min(0, "Contribution cannot be negative"),
    epfMonthlyEpsContribution: z.coerce.number().min(0, "Contribution cannot be negative"),
    targetAmount: z.coerce.number().min(1, "Target corpus must be greater than 0"),
    targetDurationMonths: z.coerce
      .number()
      .min(1, "Target duration must be at least 1 month")
      .max(600, "Target duration cannot exceed 600 months"),
  })
  .refine((data) => data.savingsCapacity <= data.monthlyIncome, {
    message: "Monthly savings cannot exceed monthly income",
    path: ["savingsCapacity"],
  })
  .refine((data) => data.monthlySip <= data.monthlyIncome, {
    message: "Monthly SIP cannot exceed monthly income",
    path: ["monthlySip"],
  });

export type OnboardingFormValues = z.infer<typeof onboardingSchema>;

const STEPS = ["Income & Savings", "Current Balances", "PF Contributions", "Wealth Goal", "Review"];

const STEP_FIELDS: (keyof OnboardingFormValues)[][] = [
  ["age", "monthlyIncome", "savingsCapacity", "monthlySip"],
  ["bankBalance", "epfEmployeeBalance", "epfEmployerBalance"],
  ["epfMonthlyEmployeeContribution", "epfMonthlyEmployerContribution", "epfMonthlyEpsContribution"],
  ["targetAmount", "targetDurationMonths"],
];

const DEFAULT_VALUES: OnboardingFormValues = {
  age: 30,
  monthlyIncome: 0,
  savingsCapacity: 0,
  monthlySip: 0,
  bankBalance: 0,
  epfEmployeeBalance: 0,
  epfEmployerBalance: 0,
  epfMonthlyEmployeeContribution: 0,
  epfMonthlyEmployerContribution: 0,
  epfMonthlyEpsContribution: 0,
  targetAmount: 0,
  targetDurationMonths: 36,
};

export function OnboardingWizard() {
  const router = useRouter();
  const [step, setStep] = React.useState(0);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    trigger,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(onboardingSchema),
    mode: "onChange",
    defaultValues: DEFAULT_VALUES,
  });

  const formValues = useWatch({ control });

  const handleNext = React.useCallback(
    async (event?: React.MouseEvent) => {
      if (event) event.preventDefault();
      const fieldsToValidate = STEP_FIELDS[step];
      if (fieldsToValidate) {
        const isValid = await trigger(fieldsToValidate);
        if (!isValid) return;
      }
      setStep((prev) => Math.min(prev + 1, STEPS.length - 1));
    },
    [step, trigger],
  );

  const handlePrev = React.useCallback(
    (event?: React.MouseEvent) => {
      if (event) event.preventDefault();
      setSubmitError(null);
      setStep((prev) => Math.max(prev - 1, 0));
    },
    [],
  );

  const onSubmit = React.useCallback(
    async (data: OnboardingFormValues) => {
      // Guard: only execute build when explicitly on the Review step
      if (step !== STEPS.length - 1) return;

      setSubmitError(null);
      setIsSubmitting(true);

      const res = await completeOnboarding(data);

      if (res.success) {
        router.push("/");
        router.refresh();
      } else {
        setSubmitError(res.error || "Failed to complete onboarding");
        setIsSubmitting(false);
      }
    },
    [step, router],
  );

  const handleFormKeyDown = React.useCallback((event: React.KeyboardEvent<HTMLFormElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
    }
  }, []);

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

      <form onSubmit={handleSubmit(onSubmit)} onKeyDown={handleFormKeyDown}>
        <CardContent className="space-y-4 min-h-[320px] flex flex-col justify-center">
          {submitError && (
            <div className="rounded-lg bg-destructive/15 p-3 text-sm text-destructive font-medium">
              {submitError}
            </div>
          )}

          {step === 0 && (
            <div className="space-y-4 animate-in fade-in-50 duration-200">
              <CardTitle className="text-xl">Personal & Income Overview</CardTitle>
              <CardDescription>Tell us about your current monthly income and savings potential.</CardDescription>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="space-y-2">
                  <Label htmlFor="ob-age">Age</Label>
                  <Input id="ob-age" type="number" placeholder="e.g. 30" {...register("age")} />
                  {errors.age && <p className="text-xs text-destructive">{errors.age.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ob-income">Monthly Income (₹) *</Label>
                  <Input id="ob-income" type="number" placeholder="e.g. 150000" {...register("monthlyIncome")} />
                  {errors.monthlyIncome && <p className="text-xs text-destructive">{errors.monthlyIncome.message}</p>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ob-savings">Monthly Savings (₹)</Label>
                  <Input id="ob-savings" type="number" placeholder="e.g. 100000" {...register("savingsCapacity")} />
                  {errors.savingsCapacity && <p className="text-xs text-destructive">{errors.savingsCapacity.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ob-sip">Target Monthly SIP (₹)</Label>
                  <Input id="ob-sip" type="number" placeholder="e.g. 50000" {...register("monthlySip")} />
                  {errors.monthlySip && <p className="text-xs text-destructive">{errors.monthlySip.message}</p>}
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
                <Input id="ob-bank" type="number" placeholder="e.g. 500000" {...register("bankBalance")} />
                {errors.bankBalance && <p className="text-xs text-destructive">{errors.bankBalance.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ob-epf-ee">EPF Employee Balance (₹)</Label>
                  <Input id="ob-epf-ee" type="number" placeholder="e.g. 150000" {...register("epfEmployeeBalance")} />
                  {errors.epfEmployeeBalance && <p className="text-xs text-destructive">{errors.epfEmployeeBalance.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ob-epf-er">EPF Employer Balance (₹)</Label>
                  <Input id="ob-epf-er" type="number" placeholder="e.g. 75000" {...register("epfEmployerBalance")} />
                  {errors.epfEmployerBalance && <p className="text-xs text-destructive">{errors.epfEmployerBalance.message}</p>}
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
                <Input id="ob-epf-m-ee" type="number" placeholder="e.g. 8500" {...register("epfMonthlyEmployeeContribution")} />
                {errors.epfMonthlyEmployeeContribution && (
                  <p className="text-xs text-destructive">{errors.epfMonthlyEmployeeContribution.message}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ob-epf-m-er">Employer Monthly EPF (₹)</Label>
                  <Input id="ob-epf-m-er" type="number" placeholder="e.g. 7250" {...register("epfMonthlyEmployerContribution")} />
                  {errors.epfMonthlyEmployerContribution && (
                    <p className="text-xs text-destructive">{errors.epfMonthlyEmployerContribution.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ob-epf-m-eps">Monthly EPS (₹)</Label>
                  <Input id="ob-epf-m-eps" type="number" placeholder="e.g. 1250" {...register("epfMonthlyEpsContribution")} />
                  {errors.epfMonthlyEpsContribution && (
                    <p className="text-xs text-destructive">{errors.epfMonthlyEpsContribution.message}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 animate-in fade-in-50 duration-200">
              <CardTitle className="text-xl">Primary Wealth Goal</CardTitle>
              <CardDescription>Define your primary financial target and investment horizon.</CardDescription>
              <div className="space-y-2 pt-2">
                <Label htmlFor="ob-target">Target Corpus Amount (₹) *</Label>
                <Input id="ob-target" type="number" placeholder="e.g. 10000000" {...register("targetAmount")} />
                {errors.targetAmount && <p className="text-xs text-destructive">{errors.targetAmount.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="ob-duration">Target Duration (Months) *</Label>
                <Input id="ob-duration" type="number" placeholder="e.g. 36" {...register("targetDurationMonths")} />
                {errors.targetDurationMonths && (
                  <p className="text-xs text-destructive">{errors.targetDurationMonths.message}</p>
                )}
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
                  <span className="font-semibold">{formatINR(Number(formValues.monthlyIncome || 0))}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs">Monthly SIP</span>
                  <span className="font-semibold">{formatINR(Number(formValues.monthlySip || 0))}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs">Starting Bank Balance</span>
                  <span className="font-semibold">{formatINR(Number(formValues.bankBalance || 0))}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs">EPF Balance</span>
                  <span className="font-semibold">
                    {formatINR(
                      Number(formValues.epfEmployeeBalance || 0) + Number(formValues.epfEmployerBalance || 0),
                    )}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs">Goal Target</span>
                  <span className="font-semibold">{formatINR(Number(formValues.targetAmount || 0))}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs">Time Horizon</span>
                  <span className="font-semibold">
                    {Math.round(Number(formValues.targetDurationMonths || 0) / 12)} years (
                    {Number(formValues.targetDurationMonths || 0)} mo)
                  </span>
                </div>
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex items-center justify-between pt-4 border-t">
          <Button type="button" variant="outline" onClick={handlePrev} disabled={step === 0 || isSubmitting}>
            <ArrowLeft className="size-4 mr-1.5" />
            Back
          </Button>

          {step < STEPS.length - 1 ? (
            <Button type="button" onClick={handleNext} disabled={isSubmitting}>
              Next
              <ArrowRight className="size-4 ml-1.5" />
            </Button>
          ) : (
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin mr-1.5" />
              ) : (
                <Check className="size-4 mr-1.5" />
              )}
              Build My Plan
            </Button>
          )}
        </CardFooter>
      </form>
    </Card>
  );
}
