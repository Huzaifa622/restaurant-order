import {
  pgTable,
  uuid,
  text,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";
import { restaurants } from "./restaurants";

export const posConnections = pgTable("pos_connections", {
  id: uuid("id").primaryKey().defaultRandom(),
  restaurantId: uuid("restaurant_id")
    .notNull()
    .references(() => restaurants.id, { onDelete: "cascade" }),
  provider: text("provider").notNull().default("square"), // "square" | "toast" | "lightspeed"
  accessToken: text("access_token").notNull(),
  locationId: text("location_id").notNull(),
  merchantId: text("merchant_id"),
  locationName: text("location_name"),
  isActive: boolean("is_active").notNull().default(true),
  syncOrders: boolean("sync_orders").notNull().default(true), // auto-push orders to POS
  lastMenuSyncAt: timestamp("last_menu_sync_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type PosConnection = typeof posConnections.$inferSelect;
export type NewPosConnection = typeof posConnections.$inferInsert;
