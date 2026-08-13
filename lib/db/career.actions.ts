"use server";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { careerEntries } from "@/lib/db/schema";
import { requireUserId } from "@/lib/db/session";
import type { CareerEntry } from "@/types/finance";

export async function getCareerEntries(): Promise<CareerEntry[]> {
  const userId = await requireUserId();
  const rows = await db.query.careerEntries.findMany({
    where: eq(careerEntries.userId, userId),
  });

  return rows.map((row) => ({
    id: row.id,
    company: row.company,
    startDate: row.startDate,
    endDate: row.endDate ?? undefined,
    startingMonthlySalary: row.startingMonthlySalary,
    revisions: row.revisions,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function saveCareerEntries(entries: CareerEntry[]): Promise<void> {
  const userId = await requireUserId();

  await db.delete(careerEntries).where(eq(careerEntries.userId, userId));

  if (entries.length > 0) {
    await db.insert(careerEntries).values(
      entries.map((item) => ({
        id: item.id || crypto.randomUUID(),
        userId,
        company: item.company,
        startDate: item.startDate,
        endDate: item.endDate ?? null,
        startingMonthlySalary: item.startingMonthlySalary,
        revisions: item.revisions,
        createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
        updatedAt: new Date(),
      })),
    );
  }
}
