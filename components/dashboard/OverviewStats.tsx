"use client";

import { CalendarClock, PiggyBank, ShieldCheck, Target, TrendingUp, Wallet } from "lucide-react";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { useSimulationState } from "@/hooks/useSimulationState";
import { usePortfolioState } from "@/hooks/usePortfolioState";
import { useGoalProjection } from "@/hooks/useGoalProjection";
import { formatPercent } from "@/lib/format/currency";
import { StatCard } from "./StatCard";

export function OverviewStats() {
  const monthlyIncome = useSimulationState("monthlyIncome");
  const monthlyExpenses = useSimulationState("monthlyExpenses");
  const monthlySip = useSimulationState("monthlySip");
  const savingsRate = useSimulationState("savingsRate");
  const pfMonthlyContribution = useSimulationState("pfMonthlyContribution");
  const liquidNetWorth = usePortfolioState("liquidNetWorth");
  const goal = useGoalProjection();

  const emergencyMonths = monthlyExpenses > 0 ? liquidNetWorth / monthlyExpenses : 0;
  const goalCompletionPct =
    goal.targetAmount > 0 ? Math.min(100, (goal.expectedCorpus / goal.targetAmount) * 100) : 0;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      <StatCard label="Monthly income" value={<CurrencyText value={monthlyIncome} compact />} icon={Wallet} />
      <StatCard
        label="Monthly investment"
        value={<CurrencyText value={monthlySip} compact />}
        icon={TrendingUp}
      />
      <StatCard label="Savings rate" value={formatPercent(savingsRate)} icon={PiggyBank} />
      <StatCard
        label="Emergency fund coverage"
        value={`${emergencyMonths.toFixed(1)} mo`}
        icon={ShieldCheck}
      />
      <StatCard
        label="Total PF contribution"
        value={<CurrencyText value={pfMonthlyContribution} compact />}
        icon={CalendarClock}
      />
      <StatCard label="Goal completion" value={formatPercent(goalCompletionPct)} icon={Target} />
    </div>
  );
}
