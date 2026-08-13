"use client";

import { CheckCircle2, Circle } from "lucide-react";
import { useMilestones } from "@/hooks/useMilestones";
import { formatMonthYear } from "@/lib/format/date";
import { cn } from "@/lib/utils";

export function MilestoneTimeline() {
  const milestones = useMilestones();

  return (
    <div className="flex gap-4 overflow-x-auto pb-2">
      {milestones.map((milestone) => (
        <div
          key={milestone.amount}
          className={cn(
            "flex min-w-32 flex-col items-center gap-1.5 rounded-lg border p-3 text-center",
            milestone.achieved && "border-primary/40 bg-primary/5",
          )}
        >
          {milestone.achieved ? (
            <CheckCircle2 className="size-5 text-primary" />
          ) : (
            <Circle className="size-5 text-muted-foreground" />
          )}
          <p className="font-heading text-sm font-semibold">{milestone.label}</p>
          <p className="text-xs text-muted-foreground">
            {milestone.achieved
              ? "Achieved"
              : milestone.estimatedDate
                ? formatMonthYear(milestone.estimatedDate)
                : "Beyond horizon"}
          </p>
        </div>
      ))}
    </div>
  );
}
