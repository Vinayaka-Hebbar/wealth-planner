import { monthlyRateFromAnnual } from "./compound";

export interface PfProjectionInput {
  employeeBalance: number;
  employerBalance: number;
  monthlyEmployeeContribution: number;
  monthlyEmployerContribution: number;
  pfAnnualRate: number;
  months: number;
}

export interface PfProjectionMonth {
  month: number;
  balance: number;
  interest: number;
  contribution: number;
}

/**
 * Month-by-month EPF projection using the PF's own rate — never the
 * equity return assumption used elsewhere for investment accounts.
 */
export function projectPf(input: PfProjectionInput): PfProjectionMonth[] {
  const r = monthlyRateFromAnnual(input.pfAnnualRate);
  const monthlyContribution =
    input.monthlyEmployeeContribution + input.monthlyEmployerContribution;
  const rows: PfProjectionMonth[] = [];

  let balance = input.employeeBalance + input.employerBalance;

  for (let month = 1; month <= input.months; month++) {
    const interest = balance * r;
    balance = balance + interest + monthlyContribution;
    rows.push({ month, balance, interest, contribution: monthlyContribution });
  }

  return rows;
}

/** PF balance at a specific month of the projection (0 returns the current balance). */
export function pfBalanceAtMonth(input: PfProjectionInput, month: number): number {
  if (month <= 0) {
    return input.employeeBalance + input.employerBalance;
  }
  const series = projectPf({ ...input, months: month });
  return series[series.length - 1].balance;
}
