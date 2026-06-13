/**
 * POST /api/billing/portal
 * Creates a Stripe Customer Portal session so the owner can manage their
 * subscription, update payment method, download invoices, or cancel.
 * Returns { url } to redirect to.
 */
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { restaurants } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST() {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;

    const [restaurant] = await db
      .select({ stripeCustomerId: restaurants.stripeCustomerId })
      .from(restaurants)
      .where(eq(restaurants.id, restaurantId));

    if (!restaurant?.stripeCustomerId) {
      return NextResponse.json(
        { error: "No billing account found. Upgrade to Pro first." },
        { status: 400 }
      );
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2026-04-22.dahlia",
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    const portalSession = await stripe.billingPortal.sessions.create({
      customer: restaurant.stripeCustomerId,
      return_url: `${appUrl}/admin/billing`,
    });

    return NextResponse.json({ url: portalSession.url });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    console.error("[billing/portal]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
