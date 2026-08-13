CREATE TYPE "public"."income_category" AS ENUM('salary', 'freelance', 'passive');--> statement-breakpoint
CREATE TYPE "public"."income_pay_type" AS ENUM('fixed', 'hourly', 'portfolio-linked');--> statement-breakpoint
CREATE TABLE "income_sources" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"category" "income_category" NOT NULL,
	"pay_type" "income_pay_type" NOT NULL,
	"fixed_monthly_amount" numeric(12, 2),
	"hourly_rate" numeric(10, 2),
	"hours_per_month" real,
	"annual_growth_rate" real NOT NULL,
	"portfolio_withdrawal_rate_pct" real,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "income_sources" ADD CONSTRAINT "income_sources_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "income_sources_userId_idx" ON "income_sources" USING btree ("user_id");