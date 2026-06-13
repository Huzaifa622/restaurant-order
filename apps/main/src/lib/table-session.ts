import { db } from "@/db";
import { orders, restaurantTables } from "@/db/schema";
import { and, eq, notInArray } from "drizzle-orm";

const TERMINAL_STATUSES = ["delivered", "refunded", "cancelled"] as const;

/** Mark a table as occupied when a new order arrives. */
export async function occupyTable(tableId: string) {
  await db
    .update(restaurantTables)
    .set({ isOccupied: true, occupiedSince: new Date() })
    .where(eq(restaurantTables.id, tableId));
}

/**
 * Auto-clear a table if every order on it has reached a terminal status.
 * Call this after updating an order's status.
 */
export async function maybeClearTable(tableId: string) {
  const active = await db
    .select({ id: orders.id })
    .from(orders)
    .where(
      and(
        eq(orders.tableId, tableId),
        notInArray(orders.status, [...TERMINAL_STATUSES])
      )
    )
    .limit(1);

  if (active.length === 0) {
    await db
      .update(restaurantTables)
      .set({ isOccupied: false, occupiedSince: null })
      .where(eq(restaurantTables.id, tableId));
  }
}

/** Force-clear a table regardless of active orders (manual staff action). */
export async function clearTable(tableId: string) {
  await db
    .update(restaurantTables)
    .set({ isOccupied: false, occupiedSince: null })
    .where(eq(restaurantTables.id, tableId));
}
