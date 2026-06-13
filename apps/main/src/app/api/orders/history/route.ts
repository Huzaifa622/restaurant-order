import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { orders, orderItems, orderItemExtras, restaurantTables } from "@/db/schema";
import { eq, and, gte, lte, desc, ilike, inArray } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;

    const { searchParams } = new URL(request.url);
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const q = searchParams.get("q") ?? "";

    // Build date filter — treat from/to as local-date boundaries
    const conditions = [
      eq(orders.restaurantId, restaurantId),
      inArray(orders.status, ["delivered", "refunded", "cancelled"]),
    ];

    if (from) {
      conditions.push(gte(orders.placedAt, new Date(from)));
    }
    if (to) {
      // Include the entire end day by rolling to start of next day
      const toDate = new Date(to);
      toDate.setDate(toDate.getDate() + 1);
      conditions.push(lte(orders.placedAt, toDate));
    }
    if (q.trim()) {
      conditions.push(ilike(orders.orderNumber, `%${q.trim()}%`));
    }

    const rawOrders = await db
      .select()
      .from(orders)
      .where(and(...conditions))
      .orderBy(desc(orders.placedAt))
      .limit(500);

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

    // Only count delivered orders in revenue — refunded/cancelled don't count
    const totalRevenue = enriched
      .filter((o) => o.status === "delivered")
      .reduce((s, o) => s + parseFloat(o.total), 0);

    return NextResponse.json({ orders: enriched, totalRevenue, count: enriched.length });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
