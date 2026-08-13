ALTER TABLE "career_entries" ALTER COLUMN "annual_growth_rate" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "career_entries" ADD COLUMN "revisions" jsonb DEFAULT '[]'::jsonb NOT NULL;