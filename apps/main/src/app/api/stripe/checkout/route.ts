import { NextResponse } from "next/server";
import Stripe from "stripe";
import { db } from "@/db";
import { restaurants, restaurantTables } from "@/db/schema";
import { eq } from "drizzle-orm";

interface CartItemInput {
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
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2026-04-22.dahlia",
    });
    const body = await request.json();
    const { restaurantId, tableId, note, customerEmail, items } = body as {
      restaurantId: string;
      tableId?: string | null;
      note?: string | null;
      customerEmail?: string | null;
      items: CartItemInput[];
    };

    if (!restaurantId || !items?.length) {
      return NextResponse.json({ error: "restaurantId and items required" }, { status: 400 });
    }

    // Look up restaurant + table
    const [restaurant, table] = await Promise.all([
      db.select().from(restaurants).where(eq(restaurants.id, restaurantId)).then((r) => r[0]),
      tableId
        ? db.select().from(restaurantTables).where(eq(restaurantTables.id, tableId)).then((r) => r[0] ?? null)
        : Promise.resolve(null),
    ]);

    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }

    // Block checkout if the table is already occupied
    if (table?.isOccupied) {
      return NextResponse.json(
        { error: "This table is currently occupied. Please ask a staff member for assistance.", code: "TABLE_OCCUPIED" },
        { status: 409 }
      );
    }

    const tableLabel = table ? `Table ${table.number}${table.area ? ` · ${table.area}` : ""}` : null;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const slug = restaurant.slug;

    // Build Stripe line items
    const lineItems = items.map((item) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: item.menuItemName + (item.variantName ? ` (${item.variantName})` : ""),
          description:
            item.extras?.length
              ? `+ ${item.extras.map((e) => e.extraName).join(", ")}`
              : undefined,
        },
        unit_amount: Math.round(item.unitPrice * 100), // cents
      },
      quantity: item.quantity,
    }));

    // Encode cart for metadata (stored as compact JSON, chunked if needed)
    const cartJson = JSON.stringify(
      items.map((i) => ({
        id: i.menuItemId,
        n: i.menuItemName,
        vid: i.variantId ?? null,
        vn: i.variantName ?? null,
        qty: i.quantity,
        up: i.unitPrice,
        tp: i.totalPrice,
        ex: i.extras?.map((e) => ({ eid: e.extraId, en: e.extraName, p: e.price })) ?? [],
      }))
    );

    // Stripe metadata values are limited to 500 chars — chunk if needed
    const meta: Record<string, string> = {
      restaurantId,
      tableId: tableId ?? "",
      note: note ?? "",
      customerEmail: customerEmail ?? "",
    };
    // Chunk cart JSON across metadata keys
    const chunkSize = 490;
    const chunks = Math.ceil(cartJson.length / chunkSize);
    meta.cartChunks = String(chunks);
    for (let i = 0; i < chunks; i++) {
      meta[`cart_${i}`] = cartJson.slice(i * chunkSize, (i + 1) * chunkSize);
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      customer_email: customerEmail || undefined,
      metadata: meta,
      success_url: `${appUrl}/api/stripe/success?session_id={CHECKOUT_SESSION_ID}&slug=${slug}${tableId ? `&table=${tableId}` : ""}`,
      cancel_url: `${appUrl}/menu/${slug}${tableId ? `?table=${tableId}` : ""}`,
      payment_intent_data: {
        description: `${restaurant.name} — Order${tableLabel ? ` · ${tableLabel}` : ""}`,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Stripe checkout error:", err);
    return NextResponse.json({ error: "Failed to create checkout session" }, { status: 500 });
  }
}
