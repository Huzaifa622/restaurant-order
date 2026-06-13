import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import Stripe from "stripe";
import { maybeClearTable } from "@/lib/table-session";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const { id } = await params;

    const [order] = await db
      .select()
      .from(orders)
      .where(and(eq(orders.id, id), eq(orders.restaurantId, session.user!.restaurantId)));

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.status === "refunded") {
      return NextResponse.json({ error: "Order is already refunded" }, { status: 400 });
    }

    if (order.stripePaymentIntentId) {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
        apiVersion: "2026-04-22.dahlia",
      });
      await stripe.refunds.create({ payment_intent: order.stripePaymentIntentId });
    }

    const [updated] = await db
      .update(orders)
      .set({ status: "refunded" })
      .where(eq(orders.id, id))
      .returning();

    if (updated.tableId) {
      maybeClearTable(updated.tableId).catch(() => {});
    }

    return NextResponse.json({ order: updated });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    console.error("Refund error:", err);
    return NextResponse.json({ error: "Failed to process refund" }, { status: 500 });
  }
}
