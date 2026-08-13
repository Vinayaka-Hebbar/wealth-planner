CREATE TYPE "public"."account_type" AS ENUM('bank', 'fd', 'epf', 'ppf', 'mutual-fund', 'equity', 'debt', 'gold', 'nps', 'cash', 'other');--> statement-breakpoint
CREATE TYPE "public"."allocation_preset" AS ENUM('conservative', 'balanced', 'growth', 'aggressive', 'custom');--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"type" "account_type" NOT NULL,
	"institution" text,
	"balance" numeric(14, 2) NOT NULL,
	"annual_return" real,
	"monthly_contribution" numeric(12, 2),
	"liquid" boolean DEFAULT true NOT NULL,
	"taxable" boolean DEFAULT true NOT NULL,
	"include_in_net_worth" boolean DEFAULT true NOT NULL,
	"include_in_goal_projection" boolean DEFAULT true NOT NULL,
	"epf_employee_balance" numeric(14, 2),
	"epf_employer_balance" numeric(14, 2),
	"epf_monthly_employee_contribution" numeric(12, 2),
	"epf_monthly_employer_contribution" numeric(12, 2),
	"epf_monthly_eps_contribution" numeric(12, 2),
	"epf_pf_annual_rate" real,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "allocation_targets" (
	"user_id" text PRIMARY KEY NOT NULL,
	"equity" real NOT NULL,
	"debt" real NOT NULL,
	"gold" real NOT NULL,
	"preset" "allocation_preset" NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "goals" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"target_amount" numeric(14, 2) NOT NULL,
	"target_date" text NOT NULL,
	"current_amount" numeric(14, 2) NOT NULL,
	"monthly_contribution" numeric(12, 2) NOT NULL,
	"assumed_annual_return" real NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "simulation_settings" (
	"user_id" text PRIMARY KEY NOT NULL,
	"monthly_income" numeric(12, 2) NOT NULL,
	"monthly_expenses" numeric(12, 2) NOT NULL,
	"monthly_sip" numeric(12, 2) NOT NULL,
	"annual_salary_growth" real NOT NULL,
	"annual_sip_growth" real NOT NULL,
	"investment_return" real NOT NULL,
	"pf_monthly_contribution" numeric(12, 2) NOT NULL,
	"pf_annual_rate" real NOT NULL,
	"inflation" real NOT NULL,
	"tax_rate" real NOT NULL,
	"target_amount" numeric(14, 2) NOT NULL,
	"target_duration_months" real NOT NULL,
	"emergency_fund_months" real NOT NULL,
	"emergency_fund_excluded" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "allocation_targets" ADD CONSTRAINT "allocation_targets_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "goals" ADD CONSTRAINT "goals_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "simulation_settings" ADD CONSTRAINT "simulation_settings_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "accounts_userId_idx" ON "accounts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "goals_userId_idx" ON "goals" USING btree ("user_id");