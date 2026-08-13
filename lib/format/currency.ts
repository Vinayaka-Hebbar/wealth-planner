const LAKH = 100_000;
const CRORE = 10_000_000;

/**
 * Indian lakh/crore currency formatting: ₹17.00L, ₹1.00Cr, ₹50,000.
 * SUMMARY.md examples mix 1-2 decimal places (e.g. "73.4L" vs "17.00L");
 * we standardize on 2 decimals for L/Cr for consistent alignment in stat cards.
 */
export function formatINR(value: number): string {
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);

  if (abs >= CRORE) {
    return `${sign}₹${(abs / CRORE).toFixed(2)}Cr`;
  }
  if (abs >= LAKH) {
    return `${sign}₹${(abs / LAKH).toFixed(2)}L`;
  }
  return `${sign}₹${Math.round(abs).toLocaleString("en-IN")}`;
}

export function formatINRCompact(value: number): string {
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);

  if (abs >= CRORE) {
    return `${sign}₹${(abs / CRORE).toFixed(1)}Cr`;
  }
  if (abs >= LAKH) {
    return `${sign}₹${(abs / LAKH).toFixed(1)}L`;
  }
  if (abs >= 1000) {
    return `${sign}₹${(abs / 1000).toFixed(1)}K`;
  }
  return `${sign}₹${Math.round(abs)}`;
}

export function formatINRFull(value: number): string {
  const sign = value < 0 ? "-" : "";
  return `${sign}₹${Math.round(Math.abs(value)).toLocaleString("en-IN")}`;
}

export function formatPercent(value: number, fractionDigits = 1): string {
  return `${value.toFixed(fractionDigits)}%`;
}
