import {
  pgTable,
  uuid,
  text,
  numeric,
  integer,
  boolean,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";
import { restaurants } from "./restaurants";

export const discountTypeEnum = pgEnum("discount_type", ["percent", "flat"]);

export const promoCodes = pgTable("promo_codes", {
  id: uuid("id").primaryKey().defaultRandom(),
  restaurantId: uuid("restaurant_id")
    .notNull()
    .references(() => restaurants.id, { onDelete: "cascade" }),
  code: text("code").notNull(),
  discountType: discountTypeEnum("discount_type").notNull().default("percent"),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(), // percent 0-100 OR flat $ off
  minOrder: numeric("min_order", { precision: 10, scale: 2 }).default("0").notNull(),
  maxUses: integer("max_uses"), // null = unlimited
  usedCount: integer("used_count").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PromoCode = typeof promoCodes.$inferSelect;
export type NewPromoCode = typeof promoCodes.$inferInsert;
