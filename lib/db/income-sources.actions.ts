"use server";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { incomeSources } from "@/lib/db/schema";
import { requireUserId } from "@/lib/db/session";
import type { IncomeCategory, IncomePayType, IncomeSource } from "@/types/finance";

export async function getIncomeSources(): Promise<IncomeSource[]> {
  const userId = await requireUserId();
  const rows = await db.query.incomeSources.findMany({
    where: eq(incomeSources.userId, userId),
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    category: row.category as IncomeCategory,
    payType: row.payType as IncomePayType,
    fixedMonthlyAmount: row.fixedMonthlyAmount ?? undefined,
    hourlyRate: row.hourlyRate ?? undefined,
    hoursPerMonth: row.hoursPerMonth ?? undefined,
    annualGrowthRate: row.annualGrowthRate,
    portfolioWithdrawalRatePct: row.portfolioWithdrawalRatePct ?? undefined,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function saveIncomeSources(sources: IncomeSource[]): Promise<void> {
  const userId = await requireUserId();

  await db.delete(incomeSources).where(eq(incomeSources.userId, userId));

  if (sources.length > 0) {
    await db.insert(incomeSources).values(
      sources.map((item) => ({
        id: item.id || crypto.randomUUID(),
        userId,
        name: item.name,
        category: item.category,
        payType: item.payType,
        fixedMonthlyAmount: item.fixedMonthlyAmount ?? null,
        hourlyRate: item.hourlyRate ?? null,
        hoursPerMonth: item.hoursPerMonth ?? null,
        annualGrowthRate: item.annualGrowthRate,
        portfolioWithdrawalRatePct: item.portfolioWithdrawalRatePct ?? null,
        createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
        updatedAt: new Date(),
      })),
    );
  }
}
