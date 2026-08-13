"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress, ProgressTrack, ProgressIndicator } from "@/components/ui/progress";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { useGoalProjection } from "@/hooks/useGoalProjection";
import { useSimulationState } from "@/hooks/useSimulationState";
import { requiredAnnualReturn, requiredMonthlyContribution } from "@/lib/calculations/goal";
import { formatPercent } from "@/lib/format/currency";
import { GoalExplanation } from "./GoalExplanation";
import { GoalStatusBadge } from "./GoalStatusBadge";

export function GoalCard() {
  const projection = useGoalProjection();
  const targetAmount = useSimulationState("targetAmount");
  const targetDurationMonths = useSimulationState("targetDurationMonths");
  const investmentReturn = useSimulationState("investmentReturn");
  const monthlySip = useSimulationState("monthlySip");

  const isGoalAchieved = projection.shortfall <= 0;
  const isFromSavings = monthlySip <= 0;

  const requiredMonthly = React.useMemo(() => {
    if (isGoalAchieved) return 0;
    return requiredMonthlyContribution({
      targetAmount,
      currentAmount: projection.investedAmount,
      months: targetDurationMonths,
      annualReturnPct: investmentReturn,
      existingRecurringFv: projection.pfCorpus,
    });
  }, [isGoalAchieved, targetAmount, targetDurationMonths, investmentReturn, projection.pfCorpus, projection.investedAmount]);

  const requiredReturn = React.useMemo(() => {
    if (isGoalAchieved) return 0;
    return requiredAnnualReturn({
      targetAmount: targetAmount - projection.pfCorpus,
      currentAmount: projection.investedAmount,
      monthlyContribution: projection.effectiveMonthlyContribution,
      months: targetDurationMonths,
    });
  }, [
    isGoalAchieved,
    targetAmount,
    projection.pfCorpus,
    projection.investedAmount,
    projection.effectiveMonthlyContribution,
    targetDurationMonths,
  ]);

  const percentToTarget = targetAmount > 0 ? Math.min(100, (projection.expectedCorpus / targetAmount) * 100) : 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardDescription>Primary Goal</CardDescription>
            <CardTitle className="font-heading text-2xl font-semibold">
              <CurrencyText value={targetAmount} /> Goal
            </CardTitle>
          </div>
          <GoalStatusBadge status={projection.status} />
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <Progress value={percentToTarget}>
          <div className="flex gap-2 items-center justify-between">
            <span className="text-sm text-muted-foreground">Projected completion</span>
            <span className="text-sm font-medium tabular-nums">{formatPercent(percentToTarget)}</span>
          </div>
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
        </Progress>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">Months remaining</p>
            <p className="font-heading text-base font-semibold">{targetDurationMonths}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Expected corpus</p>
            <p className="font-heading text-base font-semibold">
              <CurrencyText value={projection.expectedCorpus} />
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Shortfall</p>
            <p className="font-heading text-base font-semibold">
              <CurrencyText value={projection.shortfall} />
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Required monthly contribution</p>
            <p className="font-heading text-base font-semibold">
              <CurrencyText value={isGoalAchieved ? 0 : projection.effectiveMonthlyContribution + requiredMonthly} />
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Required annual return</p>
            <p className="font-heading text-base font-semibold">
              {isGoalAchieved ? "Achieved" : requiredReturn === null ? "Not achievable" : formatPercent(requiredReturn)}
            </p>
          </div>
        </div>

        <GoalExplanation
          projection={projection}
          monthlySip={projection.effectiveMonthlyContribution}
          isFromSavings={isFromSavings}
          investmentReturn={investmentReturn}
          requiredMonthly={projection.effectiveMonthlyContribution + requiredMonthly}
        />
      </CardContent>
    </Card>
  );
}
