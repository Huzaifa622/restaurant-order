import { NextResponse } from "next/server";
import Stripe from "stripe";
import { db } from "@/db";
import { orders, orderItems, orderItemExtras } from "@/db/schema";
import { nanoid } from "nanoid";
import { sendNewOrderEmail, sendCustomerReceiptEmail } from "@/lib/email";
import { profiles, restaurants, restaurantTables } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { sendWhatsAppMessage, getWAStatus } from "@/lib/whatsapp";
import { occupyTable } from "@/lib/table-session";

export async function GET(request: Request) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2026-04-22.dahlia",
  });
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("session_id");
  const slug = searchParams.get("slug");
  const tableId = searchParams.get("table");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  if (!sessionId || !slug) {
    return NextResponse.redirect(`${appUrl}/`);
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return NextResponse.redirect(`${appUrl}/menu/${slug}${tableId ? `?table=${tableId}` : ""}`);
    }

    const meta = session.metadata ?? {};

    // Reassemble cart JSON from chunks
    const chunks = parseInt(meta.cartChunks ?? "1", 10);
    let cartJson = "";
    for (let i = 0; i < chunks; i++) {
      cartJson += meta[`cart_${i}`] ?? "";
    }

    type CartChunk = {
      id: string; n: string; vid: string | null; vn: string | null;
      qty: number; up: number; tp: number;
      ex: { eid: string; en: string; p: number }[];
    };
    const cartItems: CartChunk[] = JSON.parse(cartJson);

    const restaurantId = meta.restaurantId;
    const note = meta.note || null;
    const customerEmail = meta.customerEmail || null;

    const total = cartItems.reduce((s, i) => s + i.tp, 0);
    const subtotal = total;
    const taxAmount = subtotal * 0.0875;
    const grandTotal = subtotal + taxAmount;
    const orderNumber = `Q-${nanoid(4).toUpperCase()}`;

    const paymentIntentId = typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id ?? null;

    const [order] = await db
      .insert(orders)
      .values({
        restaurantId,
        tableId: meta.tableId || null,
        orderNumber,
        status: "pending",
        kitchenNotes: note,
        subtotal: subtotal.toFixed(2),
        tax: taxAmount.toFixed(2),
        total: grandTotal.toFixed(2),
        stripePaymentIntentId: paymentIntentId,
      })
      .returning();

    for (const item of cartItems) {
      const [orderItem] = await db
        .insert(orderItems)
        .values({
          orderId: order.id,
          menuItemId: item.id,
          menuItemName: item.n,
          variantId: item.vid,
          variantName: item.vn,
          quantity: item.qty,
          unitPrice: item.up.toFixed(2),
          totalPrice: item.tp.toFixed(2),
        })
        .returning();

      if (item.ex?.length) {
        await db.insert(orderItemExtras).values(
          item.ex.map((e) => ({
            orderItemId: orderItem.id,
            extraId: e.eid || null,
            extraName: e.en,
            price: e.p.toFixed(2),
          }))
        );
      }
    }

    // Mark table as occupied
    if (meta.tableId) occupyTable(meta.tableId).catch(() => {});

    // Push order to Square POS (fire-and-forget — never blocks the redirect)
    pushToSquare(order.id, appUrl).catch((err) =>
      console.error("[square] push-order failed:", err)
    );

    // Fire emails + WhatsApp in background
    sendEmails({
      restaurantId,
      tableId: meta.tableId || null,
      orderNumber,
      cartItems,
      subtotal,
      tax: taxAmount,
      total: grandTotal,
      note,
      customerEmail,
    }).catch((err) => console.error("Email error:", err));

    sendWhatsAppNotification({
      restaurantId,
      tableId: meta.tableId || null,
      orderNumber,
      cartItems,
      total: grandTotal,
      note,
    }).catch((err) => console.error("WhatsApp error:", err));

    return NextResponse.redirect(`${appUrl}/order/${order.id}`);
  } catch (err) {
    console.error("Stripe success error:", err);
    return NextResponse.redirect(`${appUrl}/menu/${slug}${tableId ? `?table=${tableId}` : ""}`);
  }
}

type CartChunk = {
  id: string; n: string; vid: string | null; vn: string | null;
  qty: number; up: number; tp: number;
  ex: { eid: string; en: string; p: number }[];
};

async function sendEmails(opts: {
  restaurantId: string;
  tableId: string | null;
  orderNumber: string;
  cartItems: CartChunk[];
  subtotal: number;
  tax: number;
  total: number;
  note: string | null;
  customerEmail: string | null;
}) {
  const { restaurantId, tableId, orderNumber, cartItems, subtotal, tax, total, note, customerEmail } = opts;

  const [restaurant, adminProfile, tableRow] = await Promise.all([
    db.select().from(restaurants).where(eq(restaurants.id, restaurantId)).then((r) => r[0] ?? null),
    db.select().from(profiles).where(and(eq(profiles.restaurantId, restaurantId), eq(profiles.role, "owner"))).then((r) => r[0] ?? null),
    tableId
      ? db.select().from(restaurantTables).where(eq(restaurantTables.id, tableId)).then((r) => r[0] ?? null)
      : Promise.resolve(null),
  ]);

  const restaurantName = restaurant?.name ?? "Restaurant";
  const tableLabel = tableRow ? `Table ${tableRow.number}${tableRow.area ? ` · ${tableRow.area}` : ""}` : null;
  const emailItems = cartItems.map((i) => ({
    name: i.n,
    variant: i.vn,
    qty: i.qty,
    extras: i.ex.map((e) => e.en),
    total: i.tp,
  }));

  const sends: Promise<void>[] = [];
  if (adminProfile?.email) {
    sends.push(sendNewOrderEmail({ to: adminProfile.email, restaurantName, orderNumber, tableLabel, items: emailItems, subtotal, tax, total, note }));
  }
  if (customerEmail?.trim()) {
    sends.push(sendCustomerReceiptEmail({ to: customerEmail.trim(), restaurantName, orderNumber, tableLabel, items: emailItems, subtotal, tax, total }));
  }
  await Promise.all(sends);
}

async function sendWhatsAppNotification(opts: {
  restaurantId: string;
  tableId: string | null;
  orderNumber: string;
  cartItems: CartChunk[];
  total: number;
  note: string | null;
}) {
  const { status } = getWAStatus();
  if (status !== "connected") {
    console.log(`[whatsapp] skipped for order ${opts.orderNumber} — not connected (status: ${status})`);
    return;
  }

  const { restaurantId, tableId, orderNumber, cartItems, total, note } = opts;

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

  const itemLines = cartItems
    .map((i) => `  • ${i.n}${i.vn ? ` (${i.vn})` : ""} ×${i.qty} — $${i.tp.toFixed(2)}`)
    .join("\n");

  const msg = [
    `🔔 *New Order — ${orderNumber}* (Paid via Stripe)`,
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

/** Push a placed order to the connected Square POS (fire-and-forget). */
async function pushToSquare(orderId: string, appUrl: string) {
  const res = await fetch(`${appUrl}/api/pos/push-order`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId }),
  });
  const json = await res.json() as { success?: boolean; skipped?: boolean; reason?: string };
  if (json.skipped) {
    console.log(`[square] skipped push for order ${orderId}: ${json.reason}`);
  } else if (json.success) {
    console.log(`[square] ✓ order ${orderId} pushed to Square`);
  } else {
    console.error(`[square] push failed for order ${orderId}:`, json);
  }
}
