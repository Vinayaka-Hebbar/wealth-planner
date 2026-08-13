"use server";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  accounts,
  allocationTargets,
  careerEntries,
  goals,
  incomeSources,
  liabilities,
  simulationSettings,
} from "@/lib/db/schema";
import { requireUserId } from "@/lib/db/session";

export interface ExportedUserData {
  version: number;
  exportedAt: string;
  accounts: Array<Omit<typeof accounts.$inferSelect, "userId">>;
  goals: Array<Omit<typeof goals.$inferSelect, "userId">>;
  simulationSettings: Omit<typeof simulationSettings.$inferSelect, "userId"> | null;
  allocationTargets: Omit<typeof allocationTargets.$inferSelect, "userId"> | null;
  liabilities: Array<Omit<typeof liabilities.$inferSelect, "userId">>;
  incomeSources: Array<Omit<typeof incomeSources.$inferSelect, "userId">>;
  careerEntries: Array<Omit<typeof careerEntries.$inferSelect, "userId">>;
}

function omitUserId<T extends { userId: string }>(record: T): Omit<T, "userId"> {
  const copy = { ...record };
  delete (copy as Partial<T>).userId;
  return copy;
}

export async function exportUserData(): Promise<{ success: boolean; data?: ExportedUserData; error?: string }> {
  try {
    const userId = await requireUserId();

    const userAccounts = await db.query.accounts.findMany({ where: eq(accounts.userId, userId) });
    const userGoals = await db.query.goals.findMany({ where: eq(goals.userId, userId) });
    const userSettings = await db.query.simulationSettings.findFirst({ where: eq(simulationSettings.userId, userId) });
    const userAllocations = await db.query.allocationTargets.findFirst({ where: eq(allocationTargets.userId, userId) });
    const userLiabilities = await db.query.liabilities.findMany({ where: eq(liabilities.userId, userId) });
    const userIncomeSources = await db.query.incomeSources.findMany({ where: eq(incomeSources.userId, userId) });
    const userCareerEntries = await db.query.careerEntries.findMany({ where: eq(careerEntries.userId, userId) });

    const payload: ExportedUserData = {
      version: 1,
      exportedAt: new Date().toISOString(),
      accounts: userAccounts.map(omitUserId),
      goals: userGoals.map(omitUserId),
      simulationSettings: userSettings ? omitUserId(userSettings) : null,
      allocationTargets: userAllocations ? omitUserId(userAllocations) : null,
      liabilities: userLiabilities.map(omitUserId),
      incomeSources: userIncomeSources.map(omitUserId),
      careerEntries: userCareerEntries.map(omitUserId),
    };

    return { success: true, data: payload };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Export failed" };
  }
}

export async function importUserData(payload: ExportedUserData): Promise<{ success: boolean; error?: string }> {
  try {
    const userId = await requireUserId();

    if (!payload || typeof payload !== "object" || payload.version !== 1) {
      return { success: false, error: "Invalid backup file format or incompatible version." };
    }

    // Purge existing data for user before restoring
    await db.delete(accounts).where(eq(accounts.userId, userId));
    await db.delete(goals).where(eq(goals.userId, userId));
    await db.delete(simulationSettings).where(eq(simulationSettings.userId, userId));
    await db.delete(allocationTargets).where(eq(allocationTargets.userId, userId));
    await db.delete(liabilities).where(eq(liabilities.userId, userId));
    await db.delete(incomeSources).where(eq(incomeSources.userId, userId));
    await db.delete(careerEntries).where(eq(careerEntries.userId, userId));

    // Restore Accounts
    if (payload.accounts && payload.accounts.length > 0) {
      await db.insert(accounts).values(
        payload.accounts.map((acc) => ({
          ...acc,
          userId,
          createdAt: acc.createdAt ? new Date(acc.createdAt) : new Date(),
          updatedAt: acc.updatedAt ? new Date(acc.updatedAt) : new Date(),
        })),
      );
    }

    // Restore Goals
    if (payload.goals && payload.goals.length > 0) {
      await db.insert(goals).values(
        payload.goals.map((g) => ({
          ...g,
          userId,
          createdAt: g.createdAt ? new Date(g.createdAt) : new Date(),
          updatedAt: g.updatedAt ? new Date(g.updatedAt) : new Date(),
        })),
      );
    }

    // Restore Settings
    if (payload.simulationSettings) {
      await db.insert(simulationSettings).values({
        ...payload.simulationSettings,
        userId,
        updatedAt: payload.simulationSettings.updatedAt
          ? new Date(payload.simulationSettings.updatedAt)
          : new Date(),
      });
    }

    // Restore Allocations
    if (payload.allocationTargets) {
      await db.insert(allocationTargets).values({
        ...payload.allocationTargets,
        userId,
        updatedAt: payload.allocationTargets.updatedAt
          ? new Date(payload.allocationTargets.updatedAt)
          : new Date(),
      });
    }

    // Restore Liabilities
    if (payload.liabilities && payload.liabilities.length > 0) {
      await db.insert(liabilities).values(
        payload.liabilities.map((l) => ({
          ...l,
          userId,
          createdAt: l.createdAt ? new Date(l.createdAt) : new Date(),
          updatedAt: l.updatedAt ? new Date(l.updatedAt) : new Date(),
        })),
      );
    }

    // Restore Income Sources
    if (payload.incomeSources && payload.incomeSources.length > 0) {
      await db.insert(incomeSources).values(
        payload.incomeSources.map((inc) => ({
          ...inc,
          userId,
          createdAt: inc.createdAt ? new Date(inc.createdAt) : new Date(),
          updatedAt: inc.updatedAt ? new Date(inc.updatedAt) : new Date(),
        })),
      );
    }

    // Restore Career Entries
    if (payload.careerEntries && payload.careerEntries.length > 0) {
      await db.insert(careerEntries).values(
        payload.careerEntries.map((car) => ({
          ...car,
          userId,
          createdAt: car.createdAt ? new Date(car.createdAt) : new Date(),
          updatedAt: car.updatedAt ? new Date(car.updatedAt) : new Date(),
        })),
      );
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Import failed" };
  }
}
