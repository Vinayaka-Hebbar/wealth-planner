import type { AllocationTarget, FinancialAccount, InvestmentGoal, SimulationSettings } from "@/types/finance";
import { getAll, getOne, isIndexedDbAvailable, putAll, putOne } from "./db";
import {
  SETTINGS_KEY_ALLOCATION,
  SETTINGS_KEY_SIMULATION,
  STORE_ACCOUNTS,
  STORE_GOALS,
  STORE_SETTINGS,
} from "./schema";

export async function loadAccounts(): Promise<FinancialAccount[]> {
  if (!isIndexedDbAvailable()) return [];
  return getAll<FinancialAccount>(STORE_ACCOUNTS);
}

export async function saveAccounts(accounts: FinancialAccount[]): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  await putAll(STORE_ACCOUNTS, accounts);
}

export async function loadGoals(): Promise<InvestmentGoal[]> {
  if (!isIndexedDbAvailable()) return [];
  return getAll<InvestmentGoal>(STORE_GOALS);
}

export async function saveGoals(goals: InvestmentGoal[]): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  await putAll(STORE_GOALS, goals);
}

export async function loadSettings(): Promise<SimulationSettings | undefined> {
  if (!isIndexedDbAvailable()) return undefined;
  return getOne<SimulationSettings>(STORE_SETTINGS, SETTINGS_KEY_SIMULATION);
}

export async function saveSettings(settings: SimulationSettings): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  await putOne(STORE_SETTINGS, SETTINGS_KEY_SIMULATION, settings);
}

export async function loadAllocation(): Promise<AllocationTarget | undefined> {
  if (!isIndexedDbAvailable()) return undefined;
  return getOne<AllocationTarget>(STORE_SETTINGS, SETTINGS_KEY_ALLOCATION);
}

export async function saveAllocation(allocation: AllocationTarget): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  await putOne(STORE_SETTINGS, SETTINGS_KEY_ALLOCATION, allocation);
}
