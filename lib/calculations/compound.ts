/**
 * Converts a nominal annual rate to the equivalent monthly compounding rate:
 * `(1 + annualRate)^(1/12) - 1`. Never apply the annual rate directly per month.
 */
export function monthlyRateFromAnnual(annualRatePct: number): number {
  return Math.pow(1 + annualRatePct / 100, 1 / 12) - 1;
}

/** Future value of a one-time lump sum under monthly compounding. */
export function fvLumpSum(principal: number, annualRatePct: number, months: number): number {
  const r = monthlyRateFromAnnual(annualRatePct);
  return principal * Math.pow(1 + r, months);
}

export interface RecurringSipParams {
  monthlySip: number;
  annualRatePct: number;
  months: number;
  annualStepUpPct?: number;
}

/**
 * Future value of a monthly SIP with monthly compounding and an optional
 * annual step-up applied every 12 months (SIP increases at month 12, 24, ...).
 */
export function fvRecurringSip({
  monthlySip,
  annualRatePct,
  months,
  annualStepUpPct = 0,
}: RecurringSipParams): number {
  const r = monthlyRateFromAnnual(annualRatePct);
  let balance = 0;
  let currentSip = monthlySip;

  for (let month = 1; month <= months; month++) {
    if (month > 1 && (month - 1) % 12 === 0) {
      currentSip = currentSip * (1 + annualStepUpPct / 100);
    }
    balance = balance * (1 + r) + currentSip;
  }

  return balance;
}

/** Running end-of-month balance series for a recurring SIP. */
export function sipSeries({
  monthlySip,
  annualRatePct,
  months,
  annualStepUpPct = 0,
}: RecurringSipParams): number[] {
  const r = monthlyRateFromAnnual(annualRatePct);
  const series: number[] = [];
  let balance = 0;
  let currentSip = monthlySip;

  for (let month = 1; month <= months; month++) {
    if (month > 1 && (month - 1) % 12 === 0) {
      currentSip = currentSip * (1 + annualStepUpPct / 100);
    }
    balance = balance * (1 + r) + currentSip;
    series.push(balance);
  }

  return series;
}

/** SIP amount in a given year (1-indexed) after compounding the annual step-up. */
export function sipAtYear(monthlySip: number, annualStepUpPct: number, year: number): number {
  return monthlySip * Math.pow(1 + annualStepUpPct / 100, year - 1);
}

export interface RequiredStepUpInput {
  monthlySip: number;
  annualRatePct: number;
  months: number;
  targetFv: number;
}

/** Binary search for the annual SIP step-up % needed to reach targetFv. Null if unreachable within 0-100%. */
export function requiredAnnualStepUp({
  monthlySip,
  annualRatePct,
  months,
  targetFv,
}: RequiredStepUpInput): number | null {
  const fvAt = (stepUp: number) =>
    fvRecurringSip({ monthlySip, annualRatePct, months, annualStepUpPct: stepUp });

  let low = 0;
  let high = 100;

  if (fvAt(high) < targetFv) return null;
  if (fvAt(low) >= targetFv) return 0;

  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    if (fvAt(mid) >= targetFv) {
      high = mid;
    } else {
      low = mid;
    }
  }

  return high;
}
