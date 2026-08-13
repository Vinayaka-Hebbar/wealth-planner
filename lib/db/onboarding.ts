"use server";

import { redirect } from "next/navigation";
import { DEFAULT_PF_ANNUAL_RATE } from "@/lib/constants";
import { db } from "@/lib/db";
import { accounts, allocationTargets, goals, simulationSettings } from "@/lib/db/schema";
import { requireUserId } from "@/lib/db/session";
import type { OnboardingInput } from "@/types/onboarding";

export async function completeOnboarding(input: OnboardingInput): Promise<void> {
  const userId = await requireUserId();

  const totalCurrentAssets =
    input.bankBalance + (input.epfEmployeeBalance + input.epfEmployerBalance);

  const targetDate = new Date();
  targetDate.setMonth(targetDate.getMonth() + input.targetDurationMonths);

  await db.transaction(async (tx) => {
    // 1. Primary Bank Account
    await tx.insert(accounts).values({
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
      await tx.insert(accounts).values({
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
    await tx.insert(goals).values({
      id: crypto.randomUUID(),
      userId,
      name: "Primary Wealth Goal",
      targetAmount: input.targetAmount,
      targetDate: targetDate.toISOString(),
      currentAmount: totalCurrentAssets,
      monthlyContribution: input.monthlySip,
      assumedAnnualReturn: 10,
    });

    // 4. Simulation Settings
    const monthlyExpenses = Math.max(0, input.monthlyIncome - input.savingsCapacity);
    const totalPfMonthly = input.epfMonthlyEmployeeContribution + input.epfMonthlyEmployerContribution;

    await tx.insert(simulationSettings).values({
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
    });

    // 5. Allocation Targets (Balanced default: 60/30/10)
    await tx.insert(allocationTargets).values({
      userId,
      equity: 60,
      debt: 30,
      gold: 10,
      preset: "balanced",
    });
  });

  redirect("/");
}
