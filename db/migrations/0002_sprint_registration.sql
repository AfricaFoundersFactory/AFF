CREATE TABLE "sprint_registration" (
	"id" text PRIMARY KEY NOT NULL,
	"access_token_hash" text NOT NULL,
	"cohort" text NOT NULL,
	"status" text DEFAULT 'email_pending' NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"country" text NOT NULL,
	"phone" text NOT NULL,
	"email" text NOT NULL,
	"project_name" text,
	"score_answers" jsonb,
	"email_code_hash" text,
	"email_code_expires_at" timestamp,
	"email_code_attempts" integer DEFAULT 0 NOT NULL,
	"email_code_sends" integer DEFAULT 0 NOT NULL,
	"email_code_sent_at" timestamp,
	"email_verified_at" timestamp,
	"amount_xof" integer NOT NULL,
	"payment_method" text,
	"voucher_code" text,
	"voucher_issued_at" timestamp,
	"voucher_expires_at" timestamp,
	"quote_email_sent" boolean DEFAULT false NOT NULL,
	"owner_notified" boolean DEFAULT false NOT NULL,
	"paid_at" timestamp,
	"paid_confirmed_by" text,
	"confirmation_email_sent" boolean DEFAULT false NOT NULL,
	"canceled_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "sprint_registration_token_unique" ON "sprint_registration" USING btree ("access_token_hash");--> statement-breakpoint
CREATE UNIQUE INDEX "sprint_registration_voucher_unique" ON "sprint_registration" USING btree ("voucher_code");--> statement-breakpoint
CREATE INDEX "sprint_registration_cohort_status" ON "sprint_registration" USING btree ("cohort","status");--> statement-breakpoint
CREATE INDEX "sprint_registration_email" ON "sprint_registration" USING btree ("email");