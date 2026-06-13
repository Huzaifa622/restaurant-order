import { NextResponse } from "next/server";
import { requireSession, getSession } from "@/lib/session";
import { db } from "@/db";
import { ownerRestaurants, profiles } from "@/db/schema";
import { and, eq } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const userId = session.user!.id;
    const { restaurantId } = await request.json() as { restaurantId: string };

    if (!restaurantId) {
      return NextResponse.json({ error: "restaurantId is required" }, { status: 400 });
    }

    // Verify the user actually owns this restaurant
    const [membership] = await db
      .select()
      .from(ownerRestaurants)
      .where(and(eq(ownerRestaurants.ownerId, userId), eq(ownerRestaurants.restaurantId, restaurantId)));

    if (!membership) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Update active restaurant on profile
    await db.update(profiles).set({ restaurantId }).where(eq(profiles.id, userId));

    // Update session
    const ironSession = await getSession();
    if (ironSession.user) {
      ironSession.user.restaurantId = restaurantId;
      await ironSession.save();
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Failed to switch restaurant" }, { status: 500 });
  }
}
