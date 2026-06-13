/**
 * GET /api/billing/status
 * Returns the current subscription plan and status for the logged-in restaurant.
 */
import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { restaurants } from "@/db/schema";
import { eq } from "drizzle-orm";

export interface BillingStatus {
  plan: string;          // "free" | "pro"
  status: string | null; // "active" | "trialing" | "past_due" | "canceled" | null
  currentPeriodEnd: string | null; // ISO date
  trialEndsAt: string | null;
  stripeCustomerId: string | null;
  canManage: boolean; // true if a portal session can be created
}

export async function GET() {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;

    const [restaurant] = await db
      .select({
        stripePlan: restaurants.stripePlan,
        stripeStatus: restaurants.stripeStatus,
        stripeCurrentPeriodEnd: restaurants.stripeCurrentPeriodEnd,
        stripeCustomerId: restaurants.stripeCustomerId,
        trialEndsAt: restaurants.trialEndsAt,
      })
      .from(restaurants)
      .where(eq(restaurants.id, restaurantId));

    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }

    const billing: BillingStatus = {
      plan: restaurant.stripePlan ?? "free",
      status: restaurant.stripeStatus ?? null,
      currentPeriodEnd: restaurant.stripeCurrentPeriodEnd
        ? restaurant.stripeCurrentPeriodEnd.toISOString()
        : null,
      trialEndsAt: restaurant.trialEndsAt
        ? restaurant.trialEndsAt.toISOString()
        : null,
      stripeCustomerId: restaurant.stripeCustomerId ?? null,
      canManage: !!restaurant.stripeCustomerId,
    };

    return NextResponse.json({ billing });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
