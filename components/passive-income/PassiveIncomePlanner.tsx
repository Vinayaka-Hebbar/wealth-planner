"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { useNumberInputChange } from "@/hooks/useNumberInputChange";
import { useSimulationState } from "@/hooks/useSimulationState";
import { PASSIVE_INCOME_CORPUS_PRESETS, WITHDRAWAL_RATE_OPTIONS } from "@/lib/constants";
import { formatPercent } from "@/lib/format/currency";
import { PortfolioDepletionChart } from "./PortfolioDepletionChart";
import { WithdrawalRateGrid } from "./WithdrawalRateGrid";

export function PassiveIncomePlanner() {
  const defaultReturn = useSimulationState("investmentReturn");

  const [corpus, setCorpus] = React.useState(PASSIVE_INCOME_CORPUS_PRESETS[2]);
  const [withdrawalRate, setWithdrawalRate] = React.useState<number>(4);
  const [assumedReturn, setAssumedReturn] = React.useState(defaultReturn);

  const handleCorpusInputChange = useNumberInputChange(setCorpus);
  const handleReturnChange = useNumberInputChange(setAssumedReturn);

  const handlePresetClick = React.useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    setCorpus(Number(event.currentTarget.dataset.value));
  }, []);

  const handleRateClick = React.useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    setWithdrawalRate(Number(event.currentTarget.dataset.value));
  }, []);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardDescription>Passive Income Planner</CardDescription>
          <CardTitle className="text-base font-medium">Plan income after reaching a corpus</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-wrap gap-1.5">
              {PASSIVE_INCOME_CORPUS_PRESETS.map((preset) => (
                <Button
                  key={preset}
                  size="sm"
                  variant={corpus === preset ? "secondary" : "outline"}
                  className="h-7 px-2.5 text-xs"
                  data-value={preset}
                  onClick={handlePresetClick}
                >
                  <CurrencyText value={preset} compact />
                </Button>
              ))}
            </div>
            <div className="space-y-1">
              <Label htmlFor="passive-corpus">Custom corpus</Label>
              <Input id="passive-corpus" type="number" className="w-40" value={corpus} onChange={handleCorpusInputChange} />
            </div>
          </div>

          <WithdrawalRateGrid corpus={corpus} />

          <p className="rounded-lg bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
            Withdrawal rate is not the same as guaranteed investment return. A higher withdrawal rate can deplete
            your portfolio faster than it grows, especially if market returns underperform the assumption below.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium">Portfolio evolution during withdrawals</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-1">
              <Label>Withdrawal rate</Label>
              <div className="flex flex-wrap gap-1.5">
                {WITHDRAWAL_RATE_OPTIONS.map((rate) => (
                  <Button
                    key={rate}
                    size="sm"
                    variant={withdrawalRate === rate ? "secondary" : "outline"}
                    className="h-7 px-2.5 text-xs"
                    data-value={rate}
                    onClick={handleRateClick}
                  >
                    {formatPercent(rate, 0)}
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="passive-return">Assumed annual return (%)</Label>
              <Input
                id="passive-return"
                type="number"
                step="0.5"
                className="w-32"
                value={assumedReturn}
                onChange={handleReturnChange}
              />
            </div>
          </div>
          <PortfolioDepletionChart
            corpus={corpus}
            annualWithdrawalRatePct={withdrawalRate}
            annualReturnPct={assumedReturn}
            months={360}
          />
        </CardContent>
      </Card>
    </div>
  );
}
