import { monthlyRateFromAnnual } from "./compound";

/** Monthly withdrawal implied by an annual withdrawal rate. Not a guaranteed return. */
export function monthlyWithdrawal(corpus: number, annualWithdrawalRatePct: number): number {
  return (corpus * (annualWithdrawalRatePct / 100)) / 12;
}

export interface DepletionInput {
  corpus: number;
  annualWithdrawalRatePct: number;
  annualReturnPct: number;
  months: number;
}

export interface DepletionMonth {
  month: number;
  balance: number;
  withdrawn: number;
}

/** Month-by-month portfolio balance as fixed withdrawals are taken against ongoing growth. */
export function projectDepletion({
  corpus,
  annualWithdrawalRatePct,
  annualReturnPct,
  months,
}: DepletionInput): DepletionMonth[] {
  const r = monthlyRateFromAnnual(annualReturnPct);
  const withdrawal = monthlyWithdrawal(corpus, annualWithdrawalRatePct);
  const rows: DepletionMonth[] = [];

  let balance = corpus;

  for (let month = 1; month <= months; month++) {
    balance = balance * (1 + r) - withdrawal;
    balance = Math.max(0, balance);
    rows.push({ month, balance, withdrawn: withdrawal });
    if (balance <= 0) break;
  }

  return rows;
}
