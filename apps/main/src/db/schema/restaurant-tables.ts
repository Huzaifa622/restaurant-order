import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";
import { restaurants } from "./restaurants";

export const restaurantTables = pgTable("restaurant_tables", {
  id: uuid("id").primaryKey().defaultRandom(),
  restaurantId: uuid("restaurant_id")
    .notNull()
    .references(() => restaurants.id, { onDelete: "cascade" }),
  number: integer("number").notNull(),
  displayName: text("display_name").notNull(),
  area: text("area"),
  seats: integer("seats").default(2).notNull(),
  qrToken: text("qr_token").notNull().unique(), // short random token — used in QR URL /q/[token]
  isActive: boolean("is_active").default(true).notNull(),
  isOccupied: boolean("is_occupied").default(false).notNull(),
  occupiedSince: timestamp("occupied_since"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type RestaurantTable = typeof restaurantTables.$inferSelect;
export type NewRestaurantTable = typeof restaurantTables.$inferInsert;
