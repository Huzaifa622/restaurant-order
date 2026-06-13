import { pgTable, uuid, text, numeric, timestamp } from "drizzle-orm/pg-core";
import { orderItems } from "./order-items";
import { itemExtras } from "./item-extras";

export const orderItemExtras = pgTable("order_item_extras", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderItemId: uuid("order_item_id")
    .notNull()
    .references(() => orderItems.id, { onDelete: "cascade" }),
  extraId: uuid("extra_id").references(() => itemExtras.id, {
    onDelete: "set null",
  }),
  extraName: text("extra_name").notNull(), // snapshot at order time
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type OrderItemExtra = typeof orderItemExtras.$inferSelect;
export type NewOrderItemExtra = typeof orderItemExtras.$inferInsert;
