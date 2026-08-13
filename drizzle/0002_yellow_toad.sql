CREATE TYPE "public"."liability_type" AS ENUM('home_loan', 'car_loan', 'personal_loan', 'education_loan', 'other');--> statement-breakpoint
CREATE TABLE "liabilities" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"type" "liability_type" NOT NULL,
	"institution" text,
	"monthly_emi" numeric(12, 2) NOT NULL,
	"outstanding_principal" numeric(14, 2) NOT NULL,
	"interest_rate" real,
	"start_date" text NOT NULL,
	"end_date" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "liabilities" ADD CONSTRAINT "liabilities_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "liabilities_userId_idx" ON "liabilities" USING btree ("user_id");