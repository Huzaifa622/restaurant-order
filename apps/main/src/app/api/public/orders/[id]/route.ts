import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, orderItems, restaurants, restaurantTables } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, id))
    .limit(1);

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const [items, restaurant, table] = await Promise.all([
    db.select().from(orderItems).where(eq(orderItems.orderId, order.id)),
    db.select({ name: restaurants.name, slug: restaurants.slug, logoUrl: restaurants.logoUrl })
      .from(restaurants)
      .where(eq(restaurants.id, order.restaurantId))
      .then((r) => r[0] ?? null),
    order.tableId
      ? db.select({ number: restaurantTables.number, area: restaurantTables.area })
          .from(restaurantTables)
          .where(eq(restaurantTables.id, order.tableId))
          .then((r) => r[0] ?? null)
      : Promise.resolve(null),
  ]);

  return NextResponse.json({
    order: {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      subtotal: order.subtotal,
      tax: order.tax,
      total: order.total,
      kitchenNotes: order.kitchenNotes,
      placedAt: order.placedAt,
      restaurant: restaurant
        ? { name: restaurant.name, slug: restaurant.slug, logoUrl: restaurant.logoUrl }
        : null,
      table: table
        ? { number: table.number, area: table.area }
        : null,
      items: items.map((i) => ({
        menuItemName: i.menuItemName,
        variantName: i.variantName,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        totalPrice: i.totalPrice,
      })),
    },
  });
}
