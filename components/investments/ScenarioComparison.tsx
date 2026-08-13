"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { buildScenarios } from "@/lib/calculations/scenario";
import { requiredMonthlyContribution } from "@/lib/calculations/goal";
import { DEFAULT_PF_ANNUAL_RATE } from "@/lib/constants";
import { formatMonthYear } from "@/lib/format/date";
import { usePortfolioState } from "@/hooks/usePortfolioState";
import { useSimulationState } from "@/hooks/useSimulationState";

export function ScenarioComparison() {
  const goalProjectionAssets = usePortfolioState("goalProjectionAssets");
  const epfAccount = usePortfolioState("epfAccount");
  const monthlySip = useSimulationState("monthlySip");
  const investmentReturn = useSimulationState("investmentReturn");
  const targetAmount = useSimulationState("targetAmount");
  const targetDurationMonths = useSimulationState("targetDurationMonths");
  const pfMonthlyContribution = useSimulationState("pfMonthlyContribution");
  const pfAnnualRate = useSimulationState("pfAnnualRate");

  const startDate = React.useState(() => new Date().toISOString())[0];

  const scenarios = React.useMemo(() => {
    const pfBalance = epfAccount?.balance ?? 0;
    const investedAmount = Math.max(0, goalProjectionAssets - pfBalance);
    const pf = {
      employeeBalance: epfAccount?.epf?.employeeBalance ?? 0,
      employerBalance: epfAccount?.epf?.employerBalance ?? 0,
      monthlyEmployeeContribution: epfAccount?.epf?.monthlyEmployeeContribution ?? pfMonthlyContribution,
      monthlyEmployerContribution: epfAccount?.epf?.monthlyEmployerContribution ?? 0,
      pfAnnualRate: epfAccount?.epf?.pfAnnualRate ?? pfAnnualRate ?? DEFAULT_PF_ANNUAL_RATE,
      months: targetDurationMonths,
    };

    const additionalRequired = requiredMonthlyContribution({
      targetAmount,
      currentAmount: investedAmount,
      months: targetDurationMonths,
      annualReturnPct: investmentReturn,
      existingRecurringFv: 0,
    });
    const requiredSip = monthlySip + additionalRequired;

    const result = buildScenarios(
      [
        { key: "current", label: "Current Plan", monthlyContribution: monthlySip, annualReturnPct: investmentReturn },
        {
          key: "increased",
          label: "Increased Investment",
          monthlyContribution: monthlySip * 1.3,
          annualReturnPct: investmentReturn,
        },
        {
          key: "target",
          label: "₹1Cr Target Plan",
          monthlyContribution: requiredSip,
          annualReturnPct: investmentReturn,
        },
      ],
      { currentInvestedAmount: investedAmount, pf, targetAmount, months: targetDurationMonths, startDate },
    );

    return result;
  }, [
    goalProjectionAssets,
    epfAccount,
    monthlySip,
    investmentReturn,
    targetAmount,
    targetDurationMonths,
    pfMonthlyContribution,
    pfAnnualRate,
    startDate,
  ]);

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {scenarios.map((scenario) => (
        <Card key={scenario.key}>
          <CardHeader>
            <CardDescription>{scenario.label}</CardDescription>
            <CardTitle className="font-heading text-xl font-semibold">
              <CurrencyText value={scenario.finalCorpus} />
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total contributions</span>
              <CurrencyText value={scenario.totalContributions} compact />
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Investment gains</span>
              <CurrencyText value={scenario.investmentGains} compact />
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">PF value</span>
              <CurrencyText value={scenario.pfValue} compact />
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Target gap</span>
              <CurrencyText value={scenario.targetGap} compact />
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Achievement date</span>
              <span className="font-medium">
                {scenario.achievementMonth
                  ? formatMonthYear(new Date(new Date(startDate).setMonth(new Date(startDate).getMonth() + scenario.achievementMonth)).toISOString())
                  : "Beyond horizon"}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
