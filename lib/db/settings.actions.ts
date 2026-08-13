"use server";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { simulationSettings } from "@/lib/db/schema";
import { requireUserId } from "@/lib/db/session";
import type { SimulationSettings } from "@/types/finance";

export async function getSettings(): Promise<SimulationSettings | null> {
  const userId = await requireUserId();
  const row = await db.query.simulationSettings.findFirst({
    where: eq(simulationSettings.userId, userId),
  });

  if (!row) return null;

  return {
    monthlyIncome: Number(row.monthlyIncome),
    monthlyExpenses: Number(row.monthlyExpenses),
    monthlySip: Number(row.monthlySip),
    annualSalaryGrowth: Number(row.annualSalaryGrowth),
    annualSipGrowth: Number(row.annualSipGrowth),
    investmentReturn: Number(row.investmentReturn),
    pfMonthlyContribution: Number(row.pfMonthlyContribution),
    pfAnnualRate: Number(row.pfAnnualRate),
    inflation: Number(row.inflation),
    taxRate: Number(row.taxRate),
    targetAmount: Number(row.targetAmount),
    targetDurationMonths: Number(row.targetDurationMonths),
    emergencyFundMonths: Number(row.emergencyFundMonths),
    emergencyFundExcluded: Boolean(row.emergencyFundExcluded),
  };
}

export async function saveSettings(inputSettings: SimulationSettings): Promise<void> {
  const userId = await requireUserId();

  await db
    .insert(simulationSettings)
    .values({
      userId,
      monthlyIncome: inputSettings.monthlyIncome,
      monthlyExpenses: inputSettings.monthlyExpenses,
      monthlySip: inputSettings.monthlySip,
      annualSalaryGrowth: inputSettings.annualSalaryGrowth,
      annualSipGrowth: inputSettings.annualSipGrowth,
      investmentReturn: inputSettings.investmentReturn,
      pfMonthlyContribution: inputSettings.pfMonthlyContribution,
      pfAnnualRate: inputSettings.pfAnnualRate,
      inflation: inputSettings.inflation,
      taxRate: inputSettings.taxRate,
      targetAmount: inputSettings.targetAmount,
      targetDurationMonths: inputSettings.targetDurationMonths,
      emergencyFundMonths: inputSettings.emergencyFundMonths,
      emergencyFundExcluded: inputSettings.emergencyFundExcluded,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: simulationSettings.userId,
      set: {
        monthlyIncome: inputSettings.monthlyIncome,
        monthlyExpenses: inputSettings.monthlyExpenses,
        monthlySip: inputSettings.monthlySip,
        annualSalaryGrowth: inputSettings.annualSalaryGrowth,
        annualSipGrowth: inputSettings.annualSipGrowth,
        investmentReturn: inputSettings.investmentReturn,
        pfMonthlyContribution: inputSettings.pfMonthlyContribution,
        pfAnnualRate: inputSettings.pfAnnualRate,
        inflation: inputSettings.inflation,
        taxRate: inputSettings.taxRate,
        targetAmount: inputSettings.targetAmount,
        targetDurationMonths: inputSettings.targetDurationMonths,
        emergencyFundMonths: inputSettings.emergencyFundMonths,
        emergencyFundExcluded: inputSettings.emergencyFundExcluded,
        updatedAt: new Date(),
      },
    });
}
