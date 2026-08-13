"use server";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { allocationTargets } from "@/lib/db/schema";
import { requireUserId } from "@/lib/db/session";
import type { AllocationPreset, AllocationTarget } from "@/types/finance";

export async function getAllocation(): Promise<AllocationTarget | null> {
  const userId = await requireUserId();
  const row = await db.query.allocationTargets.findFirst({
    where: eq(allocationTargets.userId, userId),
  });

  if (!row) return null;

  return {
    equity: Number(row.equity),
    debt: Number(row.debt),
    gold: Number(row.gold),
    preset: row.preset as AllocationPreset,
  };
}

export async function saveAllocation(inputAllocation: AllocationTarget): Promise<void> {
  const userId = await requireUserId();

  await db
    .insert(allocationTargets)
    .values({
      userId,
      equity: inputAllocation.equity,
      debt: inputAllocation.debt,
      gold: inputAllocation.gold,
      preset: inputAllocation.preset,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: allocationTargets.userId,
      set: {
        equity: inputAllocation.equity,
        debt: inputAllocation.debt,
        gold: inputAllocation.gold,
        preset: inputAllocation.preset,
        updatedAt: new Date(),
      },
    });
}
