"use server";

import { DEFAULT_PF_ANNUAL_RATE } from "@/lib/constants";
import { db } from "@/lib/db";
import { accounts, allocationTargets, goals, simulationSettings } from "@/lib/db/schema";
import { requireUserId } from "@/lib/db/session";
import type { OnboardingInput } from "@/types/onboarding";

export async function completeOnboarding(
  input: OnboardingInput,
): Promise<{ success: boolean; error?: string }> {
  try {
    const userId = await requireUserId();
    const { eq } = await import("drizzle-orm");
    const { liabilities, incomeSources, careerEntries } = await import("@/lib/db/schema");

    // Clear previous data before applying onboarding values
    await db.delete(accounts).where(eq(accounts.userId, userId));
    await db.delete(goals).where(eq(goals.userId, userId));
    await db.delete(simulationSettings).where(eq(simulationSettings.userId, userId));
    await db.delete(allocationTargets).where(eq(allocationTargets.userId, userId));
    await db.delete(liabilities).where(eq(liabilities.userId, userId));
    await db.delete(incomeSources).where(eq(incomeSources.userId, userId));
    await db.delete(careerEntries).where(eq(careerEntries.userId, userId));

    const totalCurrentAssets =
      input.bankBalance + (input.epfEmployeeBalance + input.epfEmployerBalance);

    const targetDate = new Date();
    targetDate.setMonth(targetDate.getMonth() + input.targetDurationMonths);

    // 1. Primary Bank Account
    await db.insert(accounts).values({
      id: crypto.randomUUID(),
      userId,
      name: "Primary Savings Account",
      type: "bank",
      institution: "Bank",
      balance: input.bankBalance,
      liquid: true,
      taxable: true,
      includeInNetWorth: true,
      includeInGoalProjection: true,
    });

    // 2. EPF Account (if any balances provided)
    if (input.epfEmployeeBalance > 0 || input.epfEmployerBalance > 0) {
      await db.insert(accounts).values({
        id: crypto.randomUUID(),
        userId,
        name: "EPF Account",
        type: "epf",
        institution: "EPFO",
        balance: input.epfEmployeeBalance + input.epfEmployerBalance,
        liquid: false,
        taxable: false,
        includeInNetWorth: true,
        includeInGoalProjection: true,
        epfEmployeeBalance: input.epfEmployeeBalance,
        epfEmployerBalance: input.epfEmployerBalance,
        epfMonthlyEmployeeContribution: input.epfMonthlyEmployeeContribution,
        epfMonthlyEmployerContribution: input.epfMonthlyEmployerContribution,
        epfMonthlyEpsContribution: input.epfMonthlyEpsContribution,
        epfPfAnnualRate: DEFAULT_PF_ANNUAL_RATE,
      });
    }

    // 3. Main Financial Goal
    await db.insert(goals).values({
      id: crypto.randomUUID(),
      userId,
      name: "Primary Wealth Goal",
      targetAmount: input.targetAmount,
      targetDate: targetDate.toISOString(),
      currentAmount: totalCurrentAssets,
      monthlyContribution: input.monthlySip,
      assumedAnnualReturn: 10,
    });

    // 4. Simulation Settings (upsert)
    const monthlyExpenses = Math.max(0, input.monthlyIncome - input.savingsCapacity);
    const totalPfMonthly = input.epfMonthlyEmployeeContribution + input.epfMonthlyEmployerContribution;

    await db
      .insert(simulationSettings)
      .values({
        userId,
        monthlyIncome: input.monthlyIncome,
        monthlyExpenses,
        monthlySip: input.monthlySip,
        annualSalaryGrowth: 0,
        annualSipGrowth: 0,
        investmentReturn: 10,
        pfMonthlyContribution: totalPfMonthly,
        pfAnnualRate: DEFAULT_PF_ANNUAL_RATE,
        inflation: 6,
        taxRate: 0,
        targetAmount: input.targetAmount,
        targetDurationMonths: input.targetDurationMonths,
        emergencyFundMonths: 6,
        emergencyFundExcluded: false,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: simulationSettings.userId,
        set: {
          monthlyIncome: input.monthlyIncome,
          monthlyExpenses,
          monthlySip: input.monthlySip,
          pfMonthlyContribution: totalPfMonthly,
          targetAmount: input.targetAmount,
          targetDurationMonths: input.targetDurationMonths,
          updatedAt: new Date(),
        },
      });

    // 5. Allocation Targets (upsert)
    await db
      .insert(allocationTargets)
      .values({
        userId,
        equity: 60,
        debt: 30,
        gold: 10,
        preset: "balanced",
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: allocationTargets.userId,
        set: {
          equity: 60,
          debt: 30,
          gold: 10,
          preset: "balanced",
          updatedAt: new Date(),
        },
      });

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to complete onboarding",
    };
  }
}

export async function clearUserData(): Promise<{ success: boolean; error?: string }> {
  try {
    const userId = await requireUserId();
    const { eq } = await import("drizzle-orm");
    const { liabilities, incomeSources, careerEntries } = await import("@/lib/db/schema");
    await db.delete(accounts).where(eq(accounts.userId, userId));
    await db.delete(goals).where(eq(goals.userId, userId));
    await db.delete(simulationSettings).where(eq(simulationSettings.userId, userId));
    await db.delete(allocationTargets).where(eq(allocationTargets.userId, userId));
    await db.delete(liabilities).where(eq(liabilities.userId, userId));
    await db.delete(incomeSources).where(eq(incomeSources.userId, userId));
    await db.delete(careerEntries).where(eq(careerEntries.userId, userId));
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to clear data",
    };
  }
}
