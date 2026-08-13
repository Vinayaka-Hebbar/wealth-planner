import { relations } from "drizzle-orm";
import { boolean, index, jsonb, numeric, pgEnum, pgTable, real, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth-schema";
import type { SalaryRevision } from "@/types/finance";

export const accountTypeEnum = pgEnum("account_type", [
  "bank",
  "fd",
  "epf",
  "ppf",
  "mutual-fund",
  "equity",
  "debt",
  "gold",
  "nps",
  "cash",
  "other",
]);

export const liabilityTypeEnum = pgEnum("liability_type", [
  "home_loan",
  "car_loan",
  "personal_loan",
  "education_loan",
  "other",
]);

export const allocationPresetEnum = pgEnum("allocation_preset", [
  "conservative",
  "balanced",
  "growth",
  "aggressive",
  "custom",
]);

export const accounts = pgTable(
  "accounts",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    type: accountTypeEnum("type").notNull(),
    institution: text("institution"),
    balance: numeric("balance", { precision: 14, scale: 2, mode: "number" }).notNull(),
    annualReturn: real("annual_return"),
    monthlyContribution: numeric("monthly_contribution", { precision: 12, scale: 2, mode: "number" }),
    liquid: boolean("liquid").default(true).notNull(),
    taxable: boolean("taxable").default(true).notNull(),
    includeInNetWorth: boolean("include_in_net_worth").default(true).notNull(),
    includeInGoalProjection: boolean("include_in_goal_projection").default(true).notNull(),

    // Flattened EpfDetails columns
    epfEmployeeBalance: numeric("epf_employee_balance", { precision: 14, scale: 2, mode: "number" }),
    epfEmployerBalance: numeric("epf_employer_balance", { precision: 14, scale: 2, mode: "number" }),
    epfMonthlyEmployeeContribution: numeric("epf_monthly_employee_contribution", {
      precision: 12,
      scale: 2,
      mode: "number",
    }),
    epfMonthlyEmployerContribution: numeric("epf_monthly_employer_contribution", {
      precision: 12,
      scale: 2,
      mode: "number",
    }),
    epfMonthlyEpsContribution: numeric("epf_monthly_eps_contribution", {
      precision: 12,
      scale: 2,
      mode: "number",
    }),
    epfPfAnnualRate: real("epf_pf_annual_rate"),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("accounts_userId_idx").on(table.userId)],
);

export const goals = pgTable(
  "goals",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    targetAmount: numeric("target_amount", { precision: 14, scale: 2, mode: "number" }).notNull(),
    targetDate: text("target_date").notNull(),
    currentAmount: numeric("current_amount", { precision: 14, scale: 2, mode: "number" }).notNull(),
    monthlyContribution: numeric("monthly_contribution", { precision: 12, scale: 2, mode: "number" }).notNull(),
    assumedAnnualReturn: real("assumed_annual_return").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("goals_userId_idx").on(table.userId)],
);

export const simulationSettings = pgTable("simulation_settings", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  monthlyIncome: numeric("monthly_income", { precision: 12, scale: 2, mode: "number" }).notNull(),
  monthlyExpenses: numeric("monthly_expenses", { precision: 12, scale: 2, mode: "number" }).notNull(),
  monthlySip: numeric("monthly_sip", { precision: 12, scale: 2, mode: "number" }).notNull(),
  annualSalaryGrowth: real("annual_salary_growth").notNull(),
  annualSipGrowth: real("annual_sip_growth").notNull(),
  investmentReturn: real("investment_return").notNull(),
  pfMonthlyContribution: numeric("pf_monthly_contribution", { precision: 12, scale: 2, mode: "number" }).notNull(),
  pfAnnualRate: real("pf_annual_rate").notNull(),
  inflation: real("inflation").notNull(),
  taxRate: real("tax_rate").notNull(),
  targetAmount: numeric("target_amount", { precision: 14, scale: 2, mode: "number" }).notNull(),
  targetDurationMonths: real("target_duration_months").notNull(),
  emergencyFundMonths: real("emergency_fund_months").notNull(),
  emergencyFundExcluded: boolean("emergency_fund_excluded").default(false).notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const allocationTargets = pgTable("allocation_targets", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  equity: real("equity").notNull(),
  debt: real("debt").notNull(),
  gold: real("gold").notNull(),
  preset: allocationPresetEnum("preset").notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(user, {
    fields: [accounts.userId],
    references: [user.id],
  }),
}));

export const goalsRelations = relations(goals, ({ one }) => ({
  user: one(user, {
    fields: [goals.userId],
    references: [user.id],
  }),
}));

export const simulationSettingsRelations = relations(simulationSettings, ({ one }) => ({
  user: one(user, {
    fields: [simulationSettings.userId],
    references: [user.id],
  }),
}));

export const allocationTargetsRelations = relations(allocationTargets, ({ one }) => ({
  user: one(user, {
    fields: [allocationTargets.userId],
    references: [user.id],
  }),
}));

export const liabilities = pgTable(
  "liabilities",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    type: liabilityTypeEnum("type").notNull(),
    institution: text("institution"),
    monthlyEmi: numeric("monthly_emi", { precision: 12, scale: 2, mode: "number" }).notNull(),
    outstandingPrincipal: numeric("outstanding_principal", { precision: 14, scale: 2, mode: "number" }).notNull(),
    interestRate: real("interest_rate"),
    startDate: text("start_date").notNull(),
    endDate: text("end_date").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("liabilities_userId_idx").on(table.userId)],
);

export const liabilitiesRelations = relations(liabilities, ({ one }) => ({
  user: one(user, {
    fields: [liabilities.userId],
    references: [user.id],
  }),
}));

export const incomeCategoryEnum = pgEnum("income_category", ["salary", "freelance", "passive"]);
export const incomePayTypeEnum = pgEnum("income_pay_type", ["fixed", "hourly", "portfolio-linked"]);

export const incomeSources = pgTable(
  "income_sources",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    category: incomeCategoryEnum("category").notNull(),
    payType: incomePayTypeEnum("pay_type").notNull(),
    fixedMonthlyAmount: numeric("fixed_monthly_amount", { precision: 12, scale: 2, mode: "number" }),
    hourlyRate: numeric("hourly_rate", { precision: 10, scale: 2, mode: "number" }),
    hoursPerMonth: real("hours_per_month"),
    annualGrowthRate: real("annual_growth_rate").notNull(),
    portfolioWithdrawalRatePct: real("portfolio_withdrawal_rate_pct"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("income_sources_userId_idx").on(table.userId)],
);

export const incomeSourcesRelations = relations(incomeSources, ({ one }) => ({
  user: one(user, {
    fields: [incomeSources.userId],
    references: [user.id],
  }),
}));

export const careerEntries = pgTable(
  "career_entries",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    company: text("company").notNull(),
    startDate: text("start_date").notNull(),
    endDate: text("end_date"),
    startingMonthlySalary: numeric("starting_monthly_salary", { precision: 12, scale: 2, mode: "number" }).notNull(),
    revisions: jsonb("revisions").$type<SalaryRevision[]>().notNull().default([]),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("career_entries_userId_idx").on(table.userId)],
);

export const careerEntriesRelations = relations(careerEntries, ({ one }) => ({
  user: one(user, {
    fields: [careerEntries.userId],
    references: [user.id],
  }),
}));
