import { CurrencyText } from "@/components/shared/CurrencyText";
import type { GoalProjectionResult } from "@/lib/calculations/goal";
import { formatINR, formatPercent } from "@/lib/format/currency";

interface GoalExplanationProps {
  projection: GoalProjectionResult;
  monthlySip: number;
  isFromSavings: boolean;
  investmentReturn: number;
  requiredMonthly: number;
}

export function GoalExplanation({
  projection,
  monthlySip,
  isFromSavings,
  investmentReturn,
  requiredMonthly,
}: GoalExplanationProps) {
  return (
    <div className="rounded-lg bg-muted/50 p-3 text-sm leading-relaxed text-muted-foreground">
      <p>
        At your current <CurrencyText value={monthlySip} compact className="font-medium text-foreground" /> monthly{" "}
        {isFromSavings ? "savings" : "investment"} and assumed {formatPercent(investmentReturn)} annual investment
        return, you are projected to
        reach approximately{" "}
        <CurrencyText value={projection.expectedCorpus} compact className="font-medium text-foreground" /> instead
        of <CurrencyText value={projection.targetAmount} compact className="font-medium text-foreground" />.
      </p>
      {projection.shortfall > 0 ? (
        <p className="mt-2">
          Gap: <span className="font-medium text-foreground">{formatINR(projection.shortfall)}</span> — required
          monthly contribution: <span className="font-medium text-foreground">{formatINR(requiredMonthly)}</span>.
        </p>
      ) : (
        <p className="mt-2">You are projected to reach or exceed your goal under these assumptions.</p>
      )}
    </div>
  );
}
