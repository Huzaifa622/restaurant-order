import { pgTable, uuid, timestamp, primaryKey } from "drizzle-orm/pg-core";
import { profiles } from "./profiles";
import { restaurants } from "./restaurants";

export const ownerRestaurants = pgTable(
  "owner_restaurants",
  {
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.ownerId, t.restaurantId] })],
);

export type OwnerRestaurant = typeof ownerRestaurants.$inferSelect;
