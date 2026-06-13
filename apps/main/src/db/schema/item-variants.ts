import { pgTable, uuid, text, numeric, integer, timestamp } from "drizzle-orm/pg-core";
import { menuItems } from "./menu-items";

export const itemVariants = pgTable("item_variants", {
  id: uuid("id").primaryKey().defaultRandom(),
  itemId: uuid("item_id")
    .notNull()
    .references(() => menuItems.id, { onDelete: "cascade" }),
  name: text("name").notNull(), // e.g. '12"', '14"'
  priceAdjustment: numeric("price_adjustment", { precision: 10, scale: 2 })
    .default("0")
    .notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type ItemVariant = typeof itemVariants.$inferSelect;
export type NewItemVariant = typeof itemVariants.$inferInsert;
