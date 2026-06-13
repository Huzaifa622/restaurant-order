import {
  pgTable,
  uuid,
  text,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";
import { restaurants } from "./restaurants";

export const userRoleEnum = pgEnum("user_role", ["owner", "admin", "staff"]);

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey(), // mirrors supabase auth.users.id
  restaurantId: uuid("restaurant_id").references(() => restaurants.id, {
    onDelete: "set null",
  }),
  role: userRoleEnum("role").notNull().default("owner"),
  fullName: text("full_name"),
  email: text("email").notNull(),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Profile = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;
