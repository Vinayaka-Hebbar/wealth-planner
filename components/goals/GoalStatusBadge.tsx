import { cva, type VariantProps } from "class-variance-authority";
import { badgeVariants } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { GoalStatus } from "@/lib/calculations/goal";

const goalStatusBadgeVariants = cva("", {
  variants: {
    status: {
      "on-track": badgeVariants({ variant: "default" }),
      "needs-adjustment": badgeVariants({ variant: "secondary" }),
      "at-risk": badgeVariants({ variant: "destructive" }),
    } satisfies Record<GoalStatus, string>,
  },
});

const STATUS_LABEL = {
  "on-track": "On Track",
  "needs-adjustment": "Needs Adjustment",
  "at-risk": "At Risk",
} satisfies Record<GoalStatus, string>;

interface GoalStatusBadgeProps extends VariantProps<typeof goalStatusBadgeVariants> {
  status: GoalStatus;
  className?: string;
}

export function GoalStatusBadge({ status, className }: GoalStatusBadgeProps) {
  return <span className={cn(goalStatusBadgeVariants({ status }), className)}>{STATUS_LABEL[status]}</span>;
}
