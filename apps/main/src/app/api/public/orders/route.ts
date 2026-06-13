import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, orderItems, orderItemExtras, profiles, restaurants, restaurantTables } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { nanoid } from "nanoid";
import { sendNewOrderEmail, sendCustomerReceiptEmail } from "@/lib/email";
import { sendWhatsAppMessage, getWAStatus } from "@/lib/whatsapp";
import { occupyTable } from "@/lib/table-session";

interface OrderItemInput {
  menuItemId: string;
  menuItemName: string;
  variantId?: string | null;
  variantName?: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  extras?: { extraId: string; extraName: string; price: number }[];
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      restaurantId,
      tableId,
      note,
      items,
      customerEmail,
    } = body as {
      restaurantId: string;
      tableId?: string | null;
      note?: string | null;
      customerEmail?: string | null;
      items: OrderItemInput[];
    };

    if (!restaurantId || !items?.length) {
      return NextResponse.json({ error: "restaurantId and items are required" }, { status: 400 });
    }

    // Block order if the table is already occupied by another session
    if (tableId) {
      const [table] = await db
        .select({ isOccupied: restaurantTables.isOccupied })
        .from(restaurantTables)
        .where(eq(restaurantTables.id, tableId));
      if (table?.isOccupied) {
        return NextResponse.json(
          { error: "This table is currently occupied. Please ask a staff member for assistance.", code: "TABLE_OCCUPIED" },
          { status: 409 }
        );
      }
    }

    const total = items.reduce((s, i) => s + i.totalPrice, 0);
    const orderNumber = `Q-${nanoid(4).toUpperCase()}`;

    const subtotal = total;
    const taxAmount = subtotal * 0.0875;
    const grandTotal = subtotal + taxAmount;

    const [order] = await db
      .insert(orders)
      .values({
        restaurantId,
        tableId: tableId || null,
        orderNumber,
        status: "pending",
        kitchenNotes: note || null,
        subtotal: subtotal.toFixed(2),
        tax: taxAmount.toFixed(2),
        total: grandTotal.toFixed(2),
      })
      .returning();

    for (const item of items) {
      const [orderItem] = await db
        .insert(orderItems)
        .values({
          orderId: order.id,
          menuItemId: item.menuItemId,
          menuItemName: item.menuItemName,
          variantId: item.variantId || null,
          variantName: item.variantName || null,
          quantity: item.quantity,
          unitPrice: item.unitPrice.toFixed(2),
          totalPrice: item.totalPrice.toFixed(2),
        })
        .returning();

      if (item.extras?.length) {
        await db.insert(orderItemExtras).values(
          item.extras.map((ex) => ({
            orderItemId: orderItem.id,
            extraId: ex.extraId || null,
            extraName: ex.extraName,
            price: ex.price.toFixed(2),
          }))
        );
      }
    }

    // Fire emails + WhatsApp in the background — don't block the response
    sendEmails({
      restaurantId,
      tableId: tableId ?? null,
      orderNumber,
      items,
      subtotal,
      tax: taxAmount,
      total: grandTotal,
      note: note ?? null,
      customerEmail: customerEmail ?? null,
    }).catch((err) => console.error("Email send error:", err));

    sendWhatsAppNotification({
      restaurantId,
      tableId: tableId ?? null,
      orderNumber,
      items,
      total: grandTotal,
      note: note ?? null,
    }).catch((err) => console.error("WhatsApp send error:", err));

    // Mark the table as occupied
    if (tableId) occupyTable(tableId).catch(() => {});

    return NextResponse.json({ order: { id: order.id, orderNumber: order.orderNumber } });
  } catch (err) {
    console.error("Order creation error:", err);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}

async function sendEmails(opts: {
  restaurantId: string;
  tableId: string | null;
  orderNumber: string;
  items: OrderItemInput[];
  subtotal: number;
  tax: number;
  total: number;
  note: string | null;
  customerEmail: string | null;
}) {
  const { restaurantId, tableId, orderNumber, items, subtotal, tax, total, note, customerEmail } = opts;

  // Look up restaurant name and admin email in parallel
  const [restaurant, adminProfile, tableRow] = await Promise.all([
    db.select().from(restaurants).where(eq(restaurants.id, restaurantId)).then((r) => r[0] ?? null),
    db
      .select()
      .from(profiles)
      .where(and(eq(profiles.restaurantId, restaurantId), eq(profiles.role, "owner")))
      .then((r) => r[0] ?? null),
    tableId
      ? db.select().from(restaurantTables).where(eq(restaurantTables.id, tableId)).then((r) => r[0] ?? null)
      : Promise.resolve(null),
  ]);

  const restaurantName = restaurant?.name ?? "Restaurant";
  const tableLabel = tableRow ? `Table ${tableRow.number}${tableRow.area ? ` · ${tableRow.area}` : ""}` : null;

  const emailItems = items.map((i) => ({
    name: i.menuItemName,
    variant: i.variantName ?? null,
    qty: i.quantity,
    extras: i.extras?.map((e) => e.extraName) ?? [],
    total: i.totalPrice,
  }));

  const sends: Promise<void>[] = [];

  if (adminProfile?.email) {
    sends.push(
      sendNewOrderEmail({
        to: adminProfile.email,
        restaurantName,
        orderNumber,
        tableLabel,
        items: emailItems,
        subtotal,
        tax,
        total,
        note,
      })
    );
  }

  if (customerEmail?.trim()) {
    sends.push(
      sendCustomerReceiptEmail({
        to: customerEmail.trim(),
        restaurantName,
        orderNumber,
        tableLabel,
        items: emailItems,
        subtotal,
        tax,
        total,
      })
    );
  }

  await Promise.all(sends);
}

async function sendWhatsAppNotification(opts: {
  restaurantId: string;
  tableId: string | null;
  orderNumber: string;
  items: OrderItemInput[];
  total: number;
  note: string | null;
}) {
  const { status } = getWAStatus();
  if (status !== "connected") {
    console.log(`[whatsapp] skipped for order ${opts.orderNumber} — not connected (status: ${status})`);
    return;
  }

  const { restaurantId, tableId, orderNumber, items, total, note } = opts;

  const [restaurant, tableRow] = await Promise.all([
    db.select({ whatsappPhone: restaurants.whatsappPhone, name: restaurants.name })
      .from(restaurants).where(eq(restaurants.id, restaurantId)).then((r) => r[0] ?? null),
    tableId
      ? db.select().from(restaurantTables).where(eq(restaurantTables.id, tableId)).then((r) => r[0] ?? null)
      : Promise.resolve(null),
  ]);

  if (!restaurant?.whatsappPhone) {
    console.log(`[whatsapp] skipped for order ${orderNumber} — no whatsappPhone set on restaurant`);
    return;
  }

  const tableLabel = tableRow
    ? `Table ${tableRow.number}${tableRow.area ? ` · ${tableRow.area}` : ""}`
    : "Takeaway";

  const itemLines = items
    .map((i) => `  • ${i.menuItemName}${i.variantName ? ` (${i.variantName})` : ""} ×${i.quantity} — $${i.totalPrice.toFixed(2)}`)
    .join("\n");

  const msg = [
    `🔔 *New Order — ${orderNumber}*`,
    `📍 ${tableLabel}`,
    ``,
    itemLines,
    ``,
    `💰 *Total: $${total.toFixed(2)}*`,
    note ? `📝 Note: ${note}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  console.log(`[whatsapp] sending notification for order ${orderNumber} → ${restaurant.whatsappPhone}`);
  await sendWhatsAppMessage(restaurant.whatsappPhone, msg);
  console.log(`[whatsapp] ✓ sent for order ${orderNumber}`);
}
