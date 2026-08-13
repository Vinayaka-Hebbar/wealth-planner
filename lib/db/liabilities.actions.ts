"use server";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { liabilities } from "@/lib/db/schema";
import { requireUserId } from "@/lib/db/session";
import type { LiabilityType, LoanLiability } from "@/types/finance";

export async function getLiabilities(): Promise<LoanLiability[]> {
  const userId = await requireUserId();
  const rows = await db.query.liabilities.findMany({
    where: eq(liabilities.userId, userId),
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    type: row.type as LiabilityType,
    institution: row.institution ?? undefined,
    monthlyEmi: Number(row.monthlyEmi),
    outstandingPrincipal: Number(row.outstandingPrincipal),
    interestRate: row.interestRate ?? undefined,
    startDate: row.startDate,
    endDate: row.endDate,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function saveLiabilities(inputLiabilities: LoanLiability[]): Promise<void> {
  const userId = await requireUserId();

  await db.delete(liabilities).where(eq(liabilities.userId, userId));

  if (inputLiabilities.length > 0) {
    await db.insert(liabilities).values(
      inputLiabilities.map((item) => ({
        id: item.id || crypto.randomUUID(),
        userId,
        name: item.name,
        type: item.type,
        institution: item.institution ?? null,
        monthlyEmi: item.monthlyEmi,
        outstandingPrincipal: item.outstandingPrincipal,
        interestRate: item.interestRate ?? null,
        startDate: item.startDate,
        endDate: item.endDate,
        createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
        updatedAt: new Date(),
      })),
    );
  }
}
