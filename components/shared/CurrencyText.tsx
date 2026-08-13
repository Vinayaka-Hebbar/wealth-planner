import { formatINR, formatINRCompact } from "@/lib/format/currency";
import { cn } from "@/lib/utils";

interface CurrencyTextProps {
  value: number;
  compact?: boolean;
  className?: string;
}

export function CurrencyText({ value, compact = false, className }: CurrencyTextProps) {
  return (
    <span className={cn("tabular-nums", value < 0 && "text-destructive", className)}>
      {compact ? formatINRCompact(value) : formatINR(value)}
    </span>
  );
}
