/**
 * POST /api/stripe/webhook
 * Handles Stripe subscription lifecycle events.
 *
 * Events handled:
 *   checkout.session.completed      → save stripeCustomerId
 *   customer.subscription.created   → set plan=pro, save sub fields
 *   customer.subscription.updated   → update status / currentPeriodEnd
 *   customer.subscription.deleted   → revert to free
 *   invoice.payment_failed          → mark past_due
 *
 * Required env vars:
 *   STRIPE_SECRET_KEY
 *   STRIPE_WEBHOOK_SECRET   (from `stripe listen` or Stripe Dashboard)
 */
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { db } from "@/db";
import { restaurants } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

// Next.js App Router: disable body parsing so we can verify the raw signature
export async function POST(request: Request) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2026-04-22.dahlia",
  });

  const sig = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error("[stripe/webhook] STRIPE_WEBHOOK_SECRET not set");
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 });
  }

  let event: Stripe.Event;
  try {
    const rawBody = await request.text();
    event = stripe.webhooks.constructEvent(rawBody, sig!, webhookSecret);
  } catch (err) {
    console.error("[stripe/webhook] signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      // ── Checkout completed (subscription mode) ─────────────────────────
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.mode !== "subscription") break;

        const restaurantId = session.metadata?.restaurantId;
        if (!restaurantId) break;

        const customerId =
          typeof session.customer === "string"
            ? session.customer
            : session.customer?.id;

        if (customerId) {
          await db
            .update(restaurants)
            .set({ stripeCustomerId: customerId, updatedAt: new Date() })
            .where(eq(restaurants.id, restaurantId));
        }
        break;
      }

      // ── Subscription created ────────────────────────────────────────────
      case "customer.subscription.created": {
        const sub = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpsert(sub, stripe);
        break;
      }

      // ── Subscription updated (renewal, status change, cancellation) ─────
      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpsert(sub, stripe);
        break;
      }

      // ── Subscription deleted (hard cancel) ─────────────────────────────
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const customerId =
          typeof sub.customer === "string" ? sub.customer : sub.customer.id;

        await db
          .update(restaurants)
          .set({
            stripePlan: "free",
            stripeStatus: "canceled",
            stripeSubscriptionId: null,
            stripeCurrentPeriodEnd: null,
            updatedAt: new Date(),
          })
          .where(eq(restaurants.stripeCustomerId, customerId));
        break;
      }

      // ── Payment failed → mark past_due ─────────────────────────────────
      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId =
          typeof invoice.customer === "string"
            ? invoice.customer
            : (invoice.customer as Stripe.Customer)?.id;

        if (customerId) {
          await db
            .update(restaurants)
            .set({ stripeStatus: "past_due", updatedAt: new Date() })
            .where(eq(restaurants.stripeCustomerId, customerId));
        }
        break;
      }

      default:
        // Ignore unhandled events
        break;
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[stripe/webhook] handler error:", err);
    return NextResponse.json({ error: "Handler failed" }, { status: 500 });
  }
}

/** Shared upsert logic for subscription created + updated events. */
async function handleSubscriptionUpsert(
  sub: Stripe.Subscription,
  _stripe: Stripe
) {
  const customerId =
    typeof sub.customer === "string" ? sub.customer : sub.customer.id;

  const priceId =
    sub.items.data[0]?.price?.id ?? null;

  // current_period_end is a Unix timestamp on the raw API object;
  // newer SDK types may not expose it — access via index to stay compatible.
  const rawEnd = (sub as unknown as Record<string, number>)["current_period_end"];
  const currentPeriodEnd = rawEnd ? new Date(rawEnd * 1000) : null;

  const plan =
    sub.status === "active" || sub.status === "trialing" ? "pro" : "free";

  await db
    .update(restaurants)
    .set({
      stripePlan: plan,
      stripeStatus: sub.status,
      stripeSubscriptionId: sub.id,
      stripeCurrentPeriodEnd: currentPeriodEnd,
      stripePriceId: priceId,
      updatedAt: new Date(),
    })
    .where(eq(restaurants.stripeCustomerId, customerId));
}
