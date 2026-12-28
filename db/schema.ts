import {
  pgTable,
  text,
  timestamp,
  boolean,
  numeric,
  integer,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/**
 * AFF R03 database schema (Drizzle ORM / PostgreSQL).
 *
 * Two groups of tables:
 *  1. Better Auth's own tables (user, session, account, verification) —
 *     shape dictated by Better Auth itself, not by us. Do not rename
 *     columns without checking Better Auth's drizzle adapter docs.
 *  2. AFF application tables, each referencing `user.id`.
 *
 * See AFF_R03_AUTH_DB.md for the ORM choice rationale, activation steps,
 * and what still needs the owner's real Postgres instance.
 */

// ---------------------------------------------------------------------------
// Better Auth core tables
// ---------------------------------------------------------------------------

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// AFF application tables
// ---------------------------------------------------------------------------

/**
 * Platform-wide role, distinct from Better Auth's own tables and from
 * per-startup membership roles (see startupMembership below). This is
 * where `super_admin` lives (mission §20) — never founder/expert/investor
 * "promoted" into it by accident, always set directly in the DB or via
 * `pnpm admin:create`.
 */
export const platformRoleEnum = ["founder", "expert", "investor", "admin", "super_admin"] as const;
export type PlatformRoleDb = (typeof platformRoleEnum)[number];

export const userRole = pgTable("user_role", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  role: text("role", { enum: platformRoleEnum }).notNull().default("founder"),
  mustChangePassword: boolean("must_change_password").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const startup = pgTable("startup", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  stage: text("stage"),
  sector: text("sector"),
  country: text("country"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const membershipRoleEnum = ["owner", "admin", "member", "viewer"] as const;

export const startupMembership = pgTable(
  "startup_membership",
  {
    id: text("id").primaryKey(),
    startupId: text("startup_id")
      .notNull()
      .references(() => startup.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    role: text("role", { enum: membershipRoleEnum }).notNull().default("member"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("startup_membership_unique").on(table.startupId, table.userId)],
);

/**
 * One row per (user, entitlement code). A successful payment activates a
 * row here server-side — mission §23: "Un paiement réussi ne doit PAS se
 * contenter d'un état UI client." Never written to from a client action
 * directly; only from the payment webhook handler (Phase 7) or
 * `pnpm admin:create`-style trusted server code.
 */
export const entitlementCodeEnum = [
  "AFF_SCORE_FREE",
  "AFF_DIAGNOSTIC",
  "DECISION_ROOM",
  "BUSINESS_MODEL_SPRINT",
  "B2B_DEAL_READY",
  "PITCH_READY",
  "GRANT_READY",
  "PRODUCT_ARCH_REVIEW",
  "INVESTOR_READY",
  "DATA_ROOM_READY",
  "FOUNDER_OS",
  "FUNDRAISING_READY",
  "EXECUTIVE_ADVISORY",
  "AFF_EXPERT_PACK",
] as const;

export const entitlement = pgTable(
  "entitlement",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    code: text("code", { enum: entitlementCodeEnum }).notNull(),
    grantedAt: timestamp("granted_at").notNull().defaultNow(),
    expiresAt: timestamp("expires_at"),
    source: text("source").notNull(), // e.g. "payment:<paymentId>", "manual:<adminUserId>"
  },
  (table) => [uniqueIndex("entitlement_user_code_unique").on(table.userId, table.code)],
);

/**
 * Payment transactions. Mirrors the provider's own state machine rather
 * than inventing one; `providerRef` is the provider's transaction id, used
 * to make webhook handling idempotent (mission §7/§23/§25).
 */
export const paymentStatusEnum = [
  "pending",
  "succeeded",
  "failed",
  "refunded",
  "canceled",
] as const;

export const payment = pgTable(
  "payment",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    entitlementCode: text("entitlement_code", { enum: entitlementCodeEnum }).notNull(),
    provider: text("provider").notNull(), // "cinetpay" | "stripe"
    providerRef: text("provider_ref").notNull(),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
    currency: text("currency").notNull(), // "XOF" | "USD" | ...
    status: text("status", { enum: paymentStatusEnum }).notNull().default("pending"),
    rawPayload: jsonb("raw_payload"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("payment_provider_ref_unique").on(table.provider, table.providerRef)],
);

/**
 * Mentor booking workflow (mission §24): pack -> objective -> slot ->
 * payment -> confirmation -> prep -> session -> report -> roadmap update.
 */
export const bookingStatusEnum = [
  "draft",
  "awaiting_payment",
  "confirmed",
  "completed",
  "canceled",
  "no_show",
] as const;

export const booking = pgTable("booking", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  entitlementCode: text("entitlement_code", { enum: entitlementCodeEnum }).notNull(),
  paymentId: text("payment_id").references(() => payment.id),
  objective: text("objective"),
  slotStartsAt: timestamp("slot_starts_at"),
  status: text("status", { enum: bookingStatusEnum }).notNull().default("draft"),
  reportUrl: text("report_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

/**
 * Append-only audit log for sensitive admin/auth actions (mission §21:
 * "logger la création sans password"). Never stores secrets.
 */
export const auditLog = pgTable("audit_log", {
  id: text("id").primaryKey(),
  actorUserId: text("actor_user_id").references(() => user.id),
  action: text("action").notNull(),
  targetUserId: text("target_user_id").references(() => user.id),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/**
 * Newsletter subscriptions with explicit consent, hashed confirmation &
 * unsubscribe tokens, and durable unsubscribe state.
 */
export const newsletterStatusEnum = ["pending", "confirmed", "unsubscribed"] as const;
export type NewsletterStatus = (typeof newsletterStatusEnum)[number];

export const newsletterSubscription = pgTable(
  "newsletter_subscription",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    locale: text("locale").notNull().default("fr"),
    status: text("status", { enum: newsletterStatusEnum }).notNull().default("pending"),
    consentVersion: text("consent_version").notNull().default("2026-12"),
    confirmTokenHash: text("confirm_token_hash"),
    unsubscribeTokenHash: text("unsubscribe_token_hash").notNull(),
    consentedAt: timestamp("consented_at").notNull().defaultNow(),
    confirmedAt: timestamp("confirmed_at"),
    unsubscribedAt: timestamp("unsubscribed_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("newsletter_subscription_email_unique").on(table.email)],
);

/**
 * Durable store for public form submissions (contact, community join,
 * pitch applications) so inquiries are never lost even when Resend is not
 * yet configured in the environment.
 */
export const publicSubmissionKindEnum = ["contact", "community", "pitch", "startup"] as const;
export type PublicSubmissionKind = (typeof publicSubmissionKindEnum)[number];

export const publicSubmission = pgTable("public_submission", {
  id: text("id").primaryKey(),
  kind: text("kind", { enum: publicSubmissionKindEnum }).notNull(),
  email: text("email"),
  payload: jsonb("payload").notNull(),
  emailDelivered: boolean("email_delivered").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/**
 * Sprint AFF registrations: group coaching, one cohort of ten per month.
 *
 * email_pending -> email_verified -> awaiting_payment -> paid (or canceled)
 *
 * There is no payment aggregator: the visitor gets a unique voucher, sends it
 * on WhatsApp, makes a Mobile Money deposit, and a super_admin confirms the
 * deposit from /admin/sprint. Deposit numbers are never stored in this table
 * nor in the repository: they only live in the owner's WhatsApp messages.
 */
export const sprintStatusEnum = [
  "email_pending",
  "email_verified",
  "awaiting_payment",
  "paid",
  "canceled",
] as const;
export type SprintStatus = (typeof sprintStatusEnum)[number];

export const sprintPaymentMethodEnum = ["wave", "orange_money", "moov_money"] as const;
export type SprintPaymentMethod = (typeof sprintPaymentMethodEnum)[number];

export const sprintRegistration = pgTable(
  "sprint_registration",
  {
    id: text("id").primaryKey(),
    /** sha256 of the httpOnly cookie that lets this browser resume its own registration. */
    accessTokenHash: text("access_token_hash").notNull(),
    cohort: text("cohort").notNull(),
    status: text("status", { enum: sprintStatusEnum }).notNull().default("email_pending"),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    country: text("country").notNull(),
    phone: text("phone").notNull(), // E.164, e.g. +2250700000000
    email: text("email").notNull(),
    projectName: text("project_name"),
    scoreAnswers: jsonb("score_answers"),
    emailCodeHash: text("email_code_hash"),
    emailCodeExpiresAt: timestamp("email_code_expires_at"),
    emailCodeAttempts: integer("email_code_attempts").notNull().default(0),
    emailCodeSends: integer("email_code_sends").notNull().default(0),
    emailCodeSentAt: timestamp("email_code_sent_at"),
    emailVerifiedAt: timestamp("email_verified_at"),
    amountXof: integer("amount_xof").notNull(),
    paymentMethod: text("payment_method", { enum: sprintPaymentMethodEnum }),
    voucherCode: text("voucher_code"),
    voucherIssuedAt: timestamp("voucher_issued_at"),
    voucherExpiresAt: timestamp("voucher_expires_at"),
    quoteEmailSent: boolean("quote_email_sent").notNull().default(false),
    ownerNotified: boolean("owner_notified").notNull().default(false),
    paidAt: timestamp("paid_at"),
    paidConfirmedBy: text("paid_confirmed_by"),
    confirmationEmailSent: boolean("confirmation_email_sent").notNull().default(false),
    canceledAt: timestamp("canceled_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("sprint_registration_token_unique").on(table.accessTokenHash),
    uniqueIndex("sprint_registration_voucher_unique").on(table.voucherCode),
    index("sprint_registration_cohort_status").on(table.cohort, table.status),
    index("sprint_registration_email").on(table.email),
  ],
);
