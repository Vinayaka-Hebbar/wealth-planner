import { Lightbulb } from "lucide-react";
import type { Insight } from "@/lib/calculations/insights";

export function InsightCard({ insight }: { insight: Insight }) {
  return (
    <div className="flex gap-2.5 rounded-lg border p-3">
      <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" />
      <p className="text-sm leading-relaxed">{insight.text}</p>
    </div>
  );
}
