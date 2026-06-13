import {
  pgTable,
  uuid,
  text,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";

export const restaurants = pgTable("restaurants", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  qrToken: text("qr_token").unique(), // restaurant-level QR token for /q/r/{token}
  description: text("description"),
  cuisine: text("cuisine"),
  priceRange: text("price_range"),
  logoUrl: text("logo_url"),
  address: text("address"),
  opensAt: text("opens_at"),
  closesAt: text("closes_at"),
  isActive: boolean("is_active").default(true).notNull(),
  brandColor: text("brand_color"), // hex color for QR card branding, e.g. "#c9a96e"
  whatsappPhone: text("whatsapp_phone"), // international format e.g. 14155552671
  // SaaS subscription (Stripe Billing)
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  stripePlan: text("stripe_plan").default("free"), // "free" | "pro"
  stripeStatus: text("stripe_status"), // "active" | "trialing" | "past_due" | "canceled" | null
  stripeCurrentPeriodEnd: timestamp("stripe_current_period_end"),
  stripePriceId: text("stripe_price_id"),
  trialEndsAt: timestamp("trial_ends_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Restaurant = typeof restaurants.$inferSelect;
export type NewRestaurant = typeof restaurants.$inferInsert;
