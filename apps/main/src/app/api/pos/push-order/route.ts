/**
 * POST /api/pos/push-order
 * Internal route — pushes a Quinta order to any connected POS system.
 * Currently supports Square.
 *
 * Body: { orderId }  (Quinta orders.id UUID)
 */
import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, orderItems, orderItemExtras, posConnections, restaurantTables } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { createSquareOrder, toCents } from "@/lib/square";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { orderId: string };
    if (!body.orderId) {
      return NextResponse.json({ error: "orderId required" }, { status: 400 });
    }

    // Load order + items + extras
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, body.orderId));

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id));

    const extrasAll = await db
      .select()
      .from(orderItemExtras)
      .where(
        eq(
          orderItemExtras.orderItemId,
          items[0]?.id ?? "00000000-0000-0000-0000-000000000000"
        )
      );

    // Load all extras for all items
    const extrasMap = new Map<string, typeof extrasAll>();
    for (const item of items) {
      const extras = await db
        .select()
        .from(orderItemExtras)
        .where(eq(orderItemExtras.orderItemId, item.id));
      extrasMap.set(item.id, extras);
    }

    // Get table label
    let tableLabel: string | null = null;
    if (order.tableId) {
      const tableRow = await db
        .select({ number: restaurantTables.number, area: restaurantTables.area })
        .from(restaurantTables)
        .where(eq(restaurantTables.id, order.tableId))
        .then((r) => r[0] ?? null);
      if (tableRow) {
        tableLabel = `Table ${tableRow.number}${tableRow.area ? ` · ${tableRow.area}` : ""}`;
      }
    }

    // Get active Square connection for this restaurant
    const conn = await db
      .select()
      .from(posConnections)
      .where(
        and(
          eq(posConnections.restaurantId, order.restaurantId),
          eq(posConnections.provider, "square"),
          eq(posConnections.isActive, true),
          eq(posConnections.syncOrders, true)
        )
      )
      .then((r) => r[0] ?? null);

    if (!conn) {
      return NextResponse.json({
        skipped: true,
        reason: "No active Square connection with syncOrders=true",
      });
    }

    // Build Square line items
    const lineItems = items.map((item) => {
      const extras = extrasMap.get(item.id) ?? [];
      return {
        name: item.menuItemName + (item.variantName ? ` (${item.variantName})` : ""),
        quantity: String(item.quantity),
        base_price_money: {
          amount: toCents(item.unitPrice),
          currency: "USD",
        },
        modifiers: extras.map((e) => ({
          name: e.extraName,
          base_price_money: {
            amount: toCents(e.price),
            currency: "USD",
          },
        })),
      };
    });

    const result = await createSquareOrder(conn.accessToken, {
      idempotencyKey: order.id,
      locationId: conn.locationId,
      referenceId: order.orderNumber,
      lineItems,
      note: order.kitchenNotes,
      tableLabel,
    });

    if (!result) {
      return NextResponse.json(
        { error: "Square order creation failed" },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true, squareOrderId: result.orderId });
  } catch (err) {
    console.error("[pos/push-order]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
