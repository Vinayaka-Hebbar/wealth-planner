import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { accounts, allocationTargets, goals, simulationSettings } from "@/lib/db/schema";
import { demoAccounts, demoAllocation, demoGoal, demoSettings } from "@/lib/seed/demo-data";

export async function hasFinancialData(userId: string): Promise<boolean> {
  const existingAccount = await db.query.accounts.findFirst({
    where: eq(accounts.userId, userId),
    columns: { id: true },
  });
  return Boolean(existingAccount);
}

export async function seedDemoUserData(userId: string): Promise<void> {
  const hasData = await hasFinancialData(userId);
  if (hasData) return;

  // 1. Accounts
  await db.insert(accounts).values(
    demoAccounts.map((acc) => ({
      id: crypto.randomUUID(),
      userId,
      name: acc.name,
      type: acc.type,
      institution: acc.institution ?? null,
      balance: acc.balance,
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
    })),
  );

  // 2. Goal
  await db.insert(goals).values({
    id: crypto.randomUUID(),
    userId,
    name: demoGoal.name,
    targetAmount: demoGoal.targetAmount,
    targetDate: demoGoal.targetDate,
    currentAmount: demoGoal.currentAmount,
    monthlyContribution: demoGoal.monthlyContribution,
    assumedAnnualReturn: demoGoal.assumedAnnualReturn,
  });

  // 3. Settings (upsert)
  await db
    .insert(simulationSettings)
    .values({
      userId,
      monthlyIncome: demoSettings.monthlyIncome,
      monthlyExpenses: demoSettings.monthlyExpenses,
      monthlySip: demoSettings.monthlySip,
      annualSalaryGrowth: demoSettings.annualSalaryGrowth,
      annualSipGrowth: demoSettings.annualSipGrowth,
      investmentReturn: demoSettings.investmentReturn,
      pfMonthlyContribution: demoSettings.pfMonthlyContribution,
      pfAnnualRate: demoSettings.pfAnnualRate,
      inflation: demoSettings.inflation,
      taxRate: demoSettings.taxRate,
      targetAmount: demoSettings.targetAmount,
      targetDurationMonths: demoSettings.targetDurationMonths,
      emergencyFundMonths: demoSettings.emergencyFundMonths,
      emergencyFundExcluded: demoSettings.emergencyFundExcluded,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: simulationSettings.userId,
      set: {
        monthlyIncome: demoSettings.monthlyIncome,
        monthlyExpenses: demoSettings.monthlyExpenses,
        monthlySip: demoSettings.monthlySip,
        targetAmount: demoSettings.targetAmount,
        targetDurationMonths: demoSettings.targetDurationMonths,
        updatedAt: new Date(),
      },
    });

  // 4. Allocation (upsert)
  await db
    .insert(allocationTargets)
    .values({
      userId,
      equity: demoAllocation.equity,
      debt: demoAllocation.debt,
      gold: demoAllocation.gold,
      preset: demoAllocation.preset,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: allocationTargets.userId,
      set: {
        equity: demoAllocation.equity,
        debt: demoAllocation.debt,
        gold: demoAllocation.gold,
        preset: demoAllocation.preset,
        updatedAt: new Date(),
      },
    });
}
