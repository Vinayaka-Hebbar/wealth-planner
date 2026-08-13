"use server";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { accounts } from "@/lib/db/schema";
import { requireUserId } from "@/lib/db/session";
import type { AccountType, FinancialAccount } from "@/types/finance";

export async function getAccounts(): Promise<FinancialAccount[]> {
  const userId = await requireUserId();
  const rows = await db.query.accounts.findMany({
    where: eq(accounts.userId, userId),
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    type: row.type as AccountType,
    institution: row.institution ?? undefined,
    balance: Number(row.balance),
    annualReturn: row.annualReturn ?? undefined,
    monthlyContribution: row.monthlyContribution != null ? Number(row.monthlyContribution) : undefined,
    liquid: row.liquid,
    taxable: row.taxable,
    includeInNetWorth: row.includeInNetWorth,
    includeInGoalProjection: row.includeInGoalProjection,
    epf:
      row.type === "epf"
        ? {
            employeeBalance: Number(row.epfEmployeeBalance ?? 0),
            employerBalance: Number(row.epfEmployerBalance ?? 0),
            monthlyEmployeeContribution: Number(row.epfMonthlyEmployeeContribution ?? 0),
            monthlyEmployerContribution: Number(row.epfMonthlyEmployerContribution ?? 0),
            monthlyEpsContribution: Number(row.epfMonthlyEpsContribution ?? 0),
            pfAnnualRate: Number(row.epfPfAnnualRate ?? 0),
          }
        : undefined,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function saveAccounts(inputAccounts: FinancialAccount[]): Promise<void> {
  const userId = await requireUserId();

  await db.transaction(async (tx) => {
    await tx.delete(accounts).where(eq(accounts.userId, userId));

    if (inputAccounts.length > 0) {
      await tx.insert(accounts).values(
        inputAccounts.map((acc) => ({
          id: acc.id || crypto.randomUUID(),
          userId,
          name: acc.name,
          type: acc.type,
          institution: acc.institution ?? null,
          balance: acc.balance,
          annualReturn: acc.annualReturn ?? null,
          monthlyContribution: acc.monthlyContribution ?? null,
          liquid: acc.liquid,
          taxable: acc.taxable,
          includeInNetWorth: acc.includeInNetWorth,
          includeInGoalProjection: acc.includeInGoalProjection,
          epfEmployeeBalance: acc.epf?.employeeBalance ?? null,
          epfEmployerBalance: acc.epf?.employerBalance ?? null,
          epfMonthlyEmployeeContribution: acc.epf?.monthlyEmployeeContribution ?? null,
          epfMonthlyEmployerContribution: acc.epf?.monthlyEmployerContribution ?? null,
          epfMonthlyEpsContribution: acc.epf?.monthlyEpsContribution ?? null,
          epfPfAnnualRate: acc.epf?.pfAnnualRate ?? null,
          createdAt: acc.createdAt ? new Date(acc.createdAt) : new Date(),
          updatedAt: new Date(),
        })),
      );
    }
  });
}
