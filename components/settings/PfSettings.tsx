"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePortfolioState } from "@/hooks/usePortfolioState";
import { usePortfolioStore } from "@/hooks/usePortfolioStore";
import { useSimulationState } from "@/hooks/useSimulationState";
import { useSimulationStore } from "@/hooks/useSimulationStore";
import { saveAccounts } from "@/lib/db/accounts.actions";
import { saveSettings } from "@/lib/db/settings.actions";

export function PfSettings() {
  const simStore = useSimulationStore();
  const portStore = usePortfolioStore();

  const pfAnnualRate = useSimulationState("pfAnnualRate");
  const accounts = usePortfolioState("accounts");
  const settings = useSimulationState("settings");

  const epfAccount = React.useMemo(() => accounts.find((a) => a.type === "epf"), [accounts]);

  const eeContrib = epfAccount?.epf?.monthlyEmployeeContribution ?? 0;
  const erContrib = epfAccount?.epf?.monthlyEmployerContribution ?? 0;
  const epsContrib = epfAccount?.epf?.monthlyEpsContribution ?? 0;

  const handleRateChange = React.useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const rate = Number(event.target.value);
      simStore.updateAssumption("pfAnnualRate", rate);
      const updatedSettings = { ...settings, pfAnnualRate: rate };
      await saveSettings(updatedSettings);

      if (epfAccount) {
        const updatedAccounts = accounts.map((a) =>
          a.id === epfAccount.id && a.epf
            ? { ...a, epf: { ...a.epf, pfAnnualRate: rate } }
            : a,
        );
        portStore.setAccounts(updatedAccounts);
        await saveAccounts(updatedAccounts);
      }
    },
    [simStore, settings, epfAccount, accounts, portStore],
  );

  const handleEeChange = React.useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const val = Number(event.target.value);
      const totalPf = val + erContrib;
      simStore.updateAssumption("pfMonthlyContribution", totalPf);
      const updatedSettings = { ...settings, pfMonthlyContribution: totalPf };
      await saveSettings(updatedSettings);

      if (epfAccount) {
        const updatedAccounts = accounts.map((a) =>
          a.id === epfAccount.id && a.epf
            ? { ...a, epf: { ...a.epf, monthlyEmployeeContribution: val } }
            : a,
        );
        portStore.setAccounts(updatedAccounts);
        await saveAccounts(updatedAccounts);
      }
    },
    [erContrib, simStore, settings, epfAccount, accounts, portStore],
  );

  const handleErChange = React.useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const val = Number(event.target.value);
      const totalPf = eeContrib + val;
      simStore.updateAssumption("pfMonthlyContribution", totalPf);
      const updatedSettings = { ...settings, pfMonthlyContribution: totalPf };
      await saveSettings(updatedSettings);

      if (epfAccount) {
        const updatedAccounts = accounts.map((a) =>
          a.id === epfAccount.id && a.epf
            ? { ...a, epf: { ...a.epf, monthlyEmployerContribution: val } }
            : a,
        );
        portStore.setAccounts(updatedAccounts);
        await saveAccounts(updatedAccounts);
      }
    },
    [eeContrib, simStore, settings, epfAccount, accounts, portStore],
  );

  const handleEpsChange = React.useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const val = Number(event.target.value);

      if (epfAccount) {
        const updatedAccounts = accounts.map((a) =>
          a.id === epfAccount.id && a.epf
            ? { ...a, epf: { ...a.epf, monthlyEpsContribution: val } }
            : a,
        );
        portStore.setAccounts(updatedAccounts);
        await saveAccounts(updatedAccounts);
      }
    },
    [epfAccount, accounts, portStore],
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="space-y-1">
        <Label htmlFor="pf-rate">PF Interest Rate (%)</Label>
        <Input id="pf-rate" type="number" step="0.05" value={pfAnnualRate} onChange={handleRateChange} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="pf-ee">Employee Monthly EPF (₹)</Label>
        <Input id="pf-ee" type="number" value={eeContrib} onChange={handleEeChange} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="pf-er">Employer Monthly EPF (₹)</Label>
        <Input id="pf-er" type="number" value={erContrib} onChange={handleErChange} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="pf-eps">Monthly EPS (₹)</Label>
        <Input id="pf-eps" type="number" value={epsContrib} onChange={handleEpsChange} />
      </div>
    </div>
  );
}
