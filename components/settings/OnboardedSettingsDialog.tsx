"use client";

import * as React from "react";
import { cva } from "class-variance-authority";
import { Loader2, Save, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePortfolioState } from "@/hooks/usePortfolioState";
import { usePortfolioStore } from "@/hooks/usePortfolioStore";
import { useSimulationState } from "@/hooks/useSimulationState";
import { useSimulationStore } from "@/hooks/useSimulationStore";
import { saveAccounts } from "@/lib/db/accounts.actions";
import { saveSettings } from "@/lib/db/settings.actions";

const alertVariants = cva("rounded-lg p-3 text-xs font-medium border transition-colors", {
  variants: {
    variant: {
      success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
      error: "bg-destructive/15 text-destructive border-destructive/20",
    },
  },
  defaultVariants: {
    variant: "success",
  },
});

const editTriggerElement = (
  <Button variant="outline" size="sm">
    <SlidersHorizontal className="size-4 mr-1.5" />
    Edit Baseline Settings
  </Button>
);

const cancelCloseElement = (
  <Button type="button" variant="outline">
    Cancel
  </Button>
);

export function OnboardedSettingsDialog() {
  const simulationStore = useSimulationStore();
  const portfolioStore = usePortfolioStore();

  const settings = useSimulationState("settings");
  const accounts = usePortfolioState("accounts");

  const epfAccount = React.useMemo(() => accounts.find((a) => a.type === "epf"), [accounts]);

  const [open, setOpen] = React.useState(false);
  const [income, setIncome] = React.useState(settings.monthlyIncome);
  const [expenses, setExpenses] = React.useState(settings.monthlyExpenses);
  const [sip, setSip] = React.useState(settings.monthlySip);
  const [pfRate, setPfRate] = React.useState(settings.pfAnnualRate);
  const [eePf, setEePf] = React.useState(epfAccount?.epf?.monthlyEmployeeContribution ?? 0);
  const [erPf, setErPf] = React.useState(epfAccount?.epf?.monthlyEmployerContribution ?? 0);
  const [epsContrib, setEpsContrib] = React.useState(epfAccount?.epf?.monthlyEpsContribution ?? 0);

  const [isSaving, setIsSaving] = React.useState(false);
  const [message, setMessage] = React.useState<{ variant: "success" | "error"; text: string } | null>(null);

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        const onboarded = simulationStore.getOnboardedSettings();
        setIncome(onboarded.monthlyIncome);
        setExpenses(onboarded.monthlyExpenses);
        setSip(onboarded.monthlySip);
        setPfRate(onboarded.pfAnnualRate);
        setEePf(epfAccount?.epf?.monthlyEmployeeContribution ?? Math.round(onboarded.pfMonthlyContribution / 2));
        setErPf(epfAccount?.epf?.monthlyEmployerContribution ?? Math.round(onboarded.pfMonthlyContribution / 2));
        setEpsContrib(epfAccount?.epf?.monthlyEpsContribution ?? 0);
        setMessage(null);
      }
      setOpen(nextOpen);
    },
    [simulationStore, epfAccount],
  );

  const handleIncomeChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setIncome(Number(e.target.value));
  }, []);

  const handleExpensesChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setExpenses(Number(e.target.value));
  }, []);

  const handleSipChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSip(Number(e.target.value));
  }, []);

  const handlePfRateChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setPfRate(Number(e.target.value));
  }, []);

  const handleEePfChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setEePf(Number(e.target.value));
  }, []);

  const handleErPfChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setErPf(Number(e.target.value));
  }, []);

  const handleEpsContribChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setEpsContrib(Number(e.target.value));
  }, []);

  const handleSave = React.useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSaving(true);
      setMessage(null);

      try {
        const totalPf = eePf + erPf;
        const onboarded = simulationStore.getOnboardedSettings();
        const updatedSettings = {
          ...onboarded,
          monthlyIncome: income,
          monthlyExpenses: expenses,
          monthlySip: sip,
          pfAnnualRate: pfRate,
          pfMonthlyContribution: totalPf,
        };

        await saveSettings(updatedSettings);
        simulationStore.setOnboardedSettings(updatedSettings);

        if (epfAccount) {
          const updatedAccounts = accounts.map((a) =>
            a.id === epfAccount.id && a.epf
              ? {
                  ...a,
                  epf: {
                    ...a.epf,
                    pfAnnualRate: pfRate,
                    monthlyEmployeeContribution: eePf,
                    monthlyEmployerContribution: erPf,
                    monthlyEpsContribution: epsContrib,
                  },
                }
              : a,
          );
          portfolioStore.setAccounts(updatedAccounts);
          await saveAccounts(updatedAccounts);
        }

        setMessage({ variant: "success", text: "Onboarded baseline settings saved successfully!" });
        setTimeout(() => {
          setOpen(false);
        }, 1200);
      } catch (err) {
        setMessage({ variant: "error", text: err instanceof Error ? err.message : "Failed to save settings." });
      } finally {
        setIsSaving(false);
      }
    },
    [income, expenses, sip, pfRate, eePf, erPf, epsContrib, simulationStore, epfAccount, accounts, portfolioStore],
  );

  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium">Onboarded Financial Baseline Settings</p>
        <p className="text-xs text-muted-foreground">
          View or update your official saved income, expenses, SIP, and PF contributions & rate.
        </p>
      </div>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger render={editTriggerElement} />
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Onboarded Baseline Settings</DialogTitle>
            <DialogDescription>
              Update your official financial baseline numbers. These values are saved to your database as your true default settings.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4 pt-2">
            {message && <div className={alertVariants({ variant: message.variant })}>{message.text}</div>}

            <div className="space-y-4 p-1.5 max-h-[60vh] overflow-y-auto">
              {/* Group 1: Income & Cash Flow */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Income & Cash Flow
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label htmlFor="dlg-income">Monthly Income (₹)</Label>
                    <Input id="dlg-income" type="number" value={income} onChange={handleIncomeChange} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="dlg-expenses">Monthly Expenses (₹)</Label>
                    <Input id="dlg-expenses" type="number" value={expenses} onChange={handleExpensesChange} />
                  </div>
                  <div className="space-y-1 col-span-2 sm:col-span-1">
                    <Label htmlFor="dlg-sip">Monthly SIP (₹)</Label>
                    <Input id="dlg-sip" type="number" value={sip} onChange={handleSipChange} />
                  </div>
                </div>
              </div>

              {/* Group 2: Provident Fund (PF) */}
              <div className="space-y-2 pt-3 border-t">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Provident Fund (PF)
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label htmlFor="dlg-pf-rate">PF Interest Rate (%)</Label>
                    <Input id="dlg-pf-rate" type="number" step="0.05" value={pfRate} onChange={handlePfRateChange} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="dlg-ee-pf">Employee Monthly EPF (₹)</Label>
                    <Input id="dlg-ee-pf" type="number" value={eePf} onChange={handleEePfChange} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="dlg-er-pf">Employer Monthly EPF (₹)</Label>
                    <Input id="dlg-er-pf" type="number" value={erPf} onChange={handleErPfChange} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="dlg-eps-contrib">Monthly EPS (₹)</Label>
                    <Input id="dlg-eps-contrib" type="number" value={epsContrib} onChange={handleEpsContribChange} />
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter className="pt-2">
              <DialogClose render={cancelCloseElement} />
              <Button type="submit" disabled={isSaving}>
                {isSaving ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Save className="mr-2 size-4" />}
                Save Baseline Settings
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
