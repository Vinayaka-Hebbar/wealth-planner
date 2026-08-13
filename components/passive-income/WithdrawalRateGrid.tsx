import { Card, CardContent } from "@/components/ui/card";
import { CurrencyText } from "@/components/shared/CurrencyText";
import { monthlyWithdrawal } from "@/lib/calculations/passive-income";
import { WITHDRAWAL_RATE_OPTIONS } from "@/lib/constants";
import { formatPercent } from "@/lib/format/currency";

export function WithdrawalRateGrid({ corpus }: { corpus: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
      {WITHDRAWAL_RATE_OPTIONS.map((rate) => (
        <Card key={rate}>
          <CardContent className="space-y-1">
            <p className="text-xs text-muted-foreground">{formatPercent(rate, 0)} withdrawal</p>
            <p className="font-heading text-lg font-semibold">
              <CurrencyText value={monthlyWithdrawal(corpus, rate)} compact />
              <span className="text-xs font-normal text-muted-foreground">/mo</span>
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
