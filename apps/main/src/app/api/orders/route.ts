import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { orders, orderItems, orderItemExtras, restaurantTables } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;

    const rawOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.restaurantId, restaurantId))
      .orderBy(desc(orders.placedAt));

    const enriched = await Promise.all(
      rawOrders.map(async (order) => {
        let tableNumber: number | null = null;
        let tableArea: string | null = null;

        if (order.tableId) {
          const [table] = await db
            .select()
            .from(restaurantTables)
            .where(eq(restaurantTables.id, order.tableId));
          if (table) {
            tableNumber = table.number;
            tableArea = table.area;
          }
        }

        const items = await db
          .select()
          .from(orderItems)
          .where(eq(orderItems.orderId, order.id));

        const itemsWithExtras = await Promise.all(
          items.map(async (item) => {
            const extras = await db
              .select()
              .from(orderItemExtras)
              .where(eq(orderItemExtras.orderItemId, item.id));
            return { ...item, extras };
          })
        );

        return { ...order, tableNumber, tableArea, items: itemsWithExtras };
      })
    );

    return NextResponse.json({ orders: enriched });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
