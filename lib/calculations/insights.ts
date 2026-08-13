import { formatINR, formatPercent } from "@/lib/format/currency";
import type { GoalProjectionResult } from "./goal";

export interface InsightInput {
  monthlyIncome: number;
  monthlySip: number;
  totalContributions: number;
  investmentGains: number;
  pfCorpus: number;
  goal: GoalProjectionResult;
}

export interface Insight {
  id: string;
  text: string;
}

/** Rule-based plain-language observations derived from the current plan. Avoids fear-based language. */
export function generateInsights(input: InsightInput): Insight[] {
  const insights: Insight[] = [];

  const savingsRate = input.monthlyIncome > 0 ? (input.monthlySip / input.monthlyIncome) * 100 : 0;

  insights.push({
    id: "savings-rate",
    text: `You currently save ${formatPercent(savingsRate)} of your monthly income.`,
  });

  if (input.totalContributions > input.investmentGains) {
    insights.push({
      id: "contributions-drive-growth",
      text: "At your current savings rate, contributions — not investment returns — are the main driver of your wealth growth.",
    });
  } else {
    insights.push({
      id: "returns-drive-growth",
      text: "Investment growth is contributing more to your corpus than your contributions at this pace.",
    });
  }

  insights.push({
    id: "sip-vs-return",
    text: "Increasing your monthly SIP tends to have a larger and more predictable effect on reaching your goal than assuming a higher market return.",
  });

  if (input.pfCorpus > 0) {
    insights.push({
      id: "pf-stability",
      text: `Your PF balance of ${formatINR(input.pfCorpus)} provides a stable, retirement-oriented component of your financial assets.`,
    });
  }

  if (input.goal.status === "at-risk") {
    insights.push({
      id: "goal-behind",
      text: "Your goal is currently behind schedule under the selected assumptions. Consider increasing your monthly investment.",
    });
  } else if (input.goal.status === "needs-adjustment") {
    insights.push({
      id: "goal-adjust",
      text: "You're close to your goal, but a small increase in monthly investment would help you reach it more comfortably.",
    });
  } else {
    insights.push({
      id: "goal-on-track",
      text: "Your goal is on track under the selected assumptions.",
    });
  }

  return insights;
}
