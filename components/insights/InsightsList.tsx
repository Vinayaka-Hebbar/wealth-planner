"use client";

import { useInsights } from "@/hooks/useInsights";
import { InsightCard } from "./InsightCard";

export function InsightsList() {
  const insights = useInsights();

  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {insights.map((insight) => (
        <InsightCard key={insight.id} insight={insight} />
      ))}
    </div>
  );
}
