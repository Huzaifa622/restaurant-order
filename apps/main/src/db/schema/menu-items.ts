import {
  pgTable,
  uuid,
  text,
  numeric,
  integer,
  boolean,
  timestamp,
  pgEnum,
  json,
} from "drizzle-orm/pg-core";
import { restaurants } from "./restaurants";
import { menuCategories } from "./menu-categories";

export const menuItemStatusEnum = pgEnum("menu_item_status", [
  "live",
  "draft",
  "paused",
]);

export const menuItems = pgTable("menu_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  restaurantId: uuid("restaurant_id")
    .notNull()
    .references(() => restaurants.id, { onDelete: "cascade" }),
  categoryId: uuid("category_id").references(() => menuCategories.id, {
    onDelete: "set null",
  }),
  name: text("name").notNull(),
  description: text("description"),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  imageUrl: text("image_url"),
  status: menuItemStatusEnum("status").default("draft").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  isSoldOut: boolean("is_sold_out").default(false).notNull(),
  dietaryTags: json("dietary_tags").$type<string[]>().default([]).notNull(),
  // Availability window — "HH:MM" 24-hr format, null = always available
  availableFrom: text("available_from"),
  availableTo: text("available_to"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type MenuItem = typeof menuItems.$inferSelect;
export type NewMenuItem = typeof menuItems.$inferInsert;
