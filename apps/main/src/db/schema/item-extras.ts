import { pgTable, uuid, text, numeric, integer, timestamp } from "drizzle-orm/pg-core";
import { menuItems } from "./menu-items";

export const itemExtras = pgTable("item_extras", {
  id: uuid("id").primaryKey().defaultRandom(),
  itemId: uuid("item_id")
    .notNull()
    .references(() => menuItems.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type ItemExtra = typeof itemExtras.$inferSelect;
export type NewItemExtra = typeof itemExtras.$inferInsert;
