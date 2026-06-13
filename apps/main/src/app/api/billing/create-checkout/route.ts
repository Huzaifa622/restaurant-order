/**
 * POST /api/billing/create-checkout
 * Creates a Stripe Checkout Session for the Pro subscription plan.
 * Returns { url } to redirect the browser to.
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

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2026-04-22.dahlia",
    });

    const [restaurant] = await db
      .select({
        name: restaurants.name,
        stripeCustomerId: restaurants.stripeCustomerId,
        stripePlan: restaurants.stripePlan,
      })
      .from(restaurants)
      .where(eq(restaurants.id, restaurantId));

    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }

    if (restaurant.stripePlan === "pro") {
      return NextResponse.json({ error: "Already on Pro plan" }, { status: 400 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    const checkoutParams: Stripe.Checkout.SessionCreateParams = {
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price: process.env.STRIPE_PRO_PRICE_ID!,
          quantity: 1,
        },
      ],
      metadata: {
        restaurantId,
      },
      success_url: `${appUrl}/admin/billing?success=1`,
      cancel_url: `${appUrl}/admin/billing`,
      // Pre-fill email if we have it
      customer_email: session.user!.email ?? undefined,
    };

    // Re-use existing Stripe customer if we have one
    if (restaurant.stripeCustomerId) {
      checkoutParams.customer = restaurant.stripeCustomerId;
      delete checkoutParams.customer_email;
    }

    const checkoutSession = await stripe.checkout.sessions.create(checkoutParams);

    return NextResponse.json({ url: checkoutSession.url });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    console.error("[billing/create-checkout]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
