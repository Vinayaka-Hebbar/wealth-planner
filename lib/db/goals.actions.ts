"use server";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { goals } from "@/lib/db/schema";
import { requireUserId } from "@/lib/db/session";
import type { InvestmentGoal } from "@/types/finance";

export async function getGoals(): Promise<InvestmentGoal[]> {
  const userId = await requireUserId();
  const rows = await db.query.goals.findMany({
    where: eq(goals.userId, userId),
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    targetAmount: Number(row.targetAmount),
    targetDate: row.targetDate,
    currentAmount: Number(row.currentAmount),
    monthlyContribution: Number(row.monthlyContribution),
    assumedAnnualReturn: Number(row.assumedAnnualReturn),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function saveGoals(inputGoals: InvestmentGoal[]): Promise<void> {
  const userId = await requireUserId();

  await db.transaction(async (tx) => {
    await tx.delete(goals).where(eq(goals.userId, userId));

    if (inputGoals.length > 0) {
      await tx.insert(goals).values(
        inputGoals.map((goal) => ({
          id: goal.id || crypto.randomUUID(),
          userId,
          name: goal.name,
          targetAmount: goal.targetAmount,
          targetDate: goal.targetDate,
          currentAmount: goal.currentAmount,
          monthlyContribution: goal.monthlyContribution,
          assumedAnnualReturn: goal.assumedAnnualReturn,
          createdAt: goal.createdAt ? new Date(goal.createdAt) : new Date(),
          updatedAt: new Date(),
        })),
      );
    }
  });
}
